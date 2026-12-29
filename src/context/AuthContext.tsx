/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Enums, Tables } from '@/integrations/supabase/types';
import { identifyUser, clearUser } from '@/lib/sentry';
import { isNetworkError, withNetworkRetry } from '@/lib/networkRetry';
import { offlineService } from '@/lib/OfflineService';
import { useNotificationStore, captureErrorDetails } from '@/store/notificationStore';

type AppRole = Enums<'app_role'>;
type Profile = Tables<'profiles'>;

interface AuthContextType {
  user: Profile | null;
  session: import('@supabase/supabase-js').Session | null;
  isLoading: boolean;
  userRole: AppRole | null;
  storeId: string | null;
  storeName: string | null;
  subscriptionStatus: 'active' | 'inactive' | 'trial' | null;
  isSuperAdmin: boolean;
  switchStore: (newStoreId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  isLoading: true,
  userRole: null,
  storeId: null,
  storeName: null,
  subscriptionStatus: null,
  isSuperAdmin: false,
  switchStore: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<{
    user: Profile | null;
    session: import('@supabase/supabase-js').Session | null;
    isLoading: boolean;
    userRole: AppRole | null;
    storeId: string | null;
    storeName: string | null;
    subscriptionStatus: 'active' | 'inactive' | 'trial' | null;
    isSuperAdmin: boolean;
  }>({
    user: null,
    session: null,
    isLoading: true,
    userRole: null,
    storeId: null,
    storeName: null,
    subscriptionStatus: null,
    isSuperAdmin: false,
  });

  const isMounted = React.useRef(true);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  const fetchProfileAndRole = async (userId: string) => {
    // Falló la red al recargar a quien ya estaba dentro: se conserva lo que había.
    const isOfflineRefresh = (error: unknown, prev: { user: { id: string } | null }) =>
      isNetworkError(error) && prev.user?.id === userId;

    const { data: profile, error: profileError } = await withNetworkRetry(() =>
      supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single(),
    );

    if (profileError || !profile) {
      console.error("Error fetching user profile:", profileError);

      // Agregar a notificaciones
      const { addNotification } = useNotificationStore.getState();
      addNotification({
        level: 'error',
        title: 'Error al cargar perfil',
        message: profileError?.message || 'No se pudo cargar el perfil de usuario',
        details: captureErrorDetails(profileError),
        context: {
          component: 'AuthContext',
          action: 'fetchProfileAndRole',
          userId,
        },
      });

      if (isMounted.current) {
        // Sin conexión, quien ya estaba dentro sigue dentro: se conserva su perfil.
        setAuthState(prev =>
          isOfflineRefresh(profileError, prev)
            ? prev
            : { ...prev, user: null, userRole: null, storeId: null, storeName: null },
        );
      }
      return;
    }

    const { data: roleData, error: roleError } = await withNetworkRetry(() =>
      supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .maybeSingle(),
    );

    if (roleError) {
      console.error("Error fetching user role:", roleError);

      // Agregar a notificaciones
      const { addNotification } = useNotificationStore.getState();
      addNotification({
        level: 'warning',
        title: 'Error al cargar rol',
        message: roleError?.message || 'No se pudo cargar el rol de usuario',
        details: captureErrorDetails(roleError),
        context: {
          component: 'AuthContext',
          action: 'fetchUserRole',
          userId,
        },
      });
    }

    let storeName = null;
    let subscriptionStatus = null;
    if (profile.store_id) {
      const { data: storeData } = await supabase
        .from('stores')
        .select('name, config, subscription_status')
        .eq('id', profile.store_id)
        .maybeSingle();
      if (storeData) {
        storeName = storeData.name;
        subscriptionStatus = storeData.subscription_status || (storeData.config as Record<string, any>)?.subscription_status || 'active';
      }
    }

    if (isMounted.current) {
      setAuthState(prev => ({
        ...prev,
        user: profile,
        userRole: isOfflineRefresh(roleError, prev) ? prev.userRole : (roleData?.role as AppRole) || null,
        storeId: profile.store_id,
        storeName,
        subscriptionStatus: subscriptionStatus as any,
        isSuperAdmin: profile.is_superadmin === true,
      }));

      // El perfil cargó: los avisos de un intento anterior ya no aplican.
      if (!roleError) useNotificationStore.getState().clearFromComponent('AuthContext');

      // Identify user in Sentry for error context
      identifyUser({
        id: profile.id,
        email: profile.email || undefined,
        name: profile.name || undefined,
      });
    }
  };

  const switchStore = async (newStoreId: string) => {
    const userId = authState.user?.id;
    if (!userId) return;

    const { error } = await supabase
      .from('profiles')
      .update({ store_id: newStoreId })
      .eq('id', userId);

    if (error) {
      console.error("Error updating user store profile:", error);
      throw error;
    }

    // Refresh profile state
    await fetchProfileAndRole(userId);
  };

  useEffect(() => {
    // 1. Register listener BEFORE getSession()
    const { data: authData } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!isMounted.current) return;

        if (event === 'SIGNED_OUT') {
          setAuthState({ user: null, session: null, isLoading: false, userRole: null, storeId: null, storeName: null, subscriptionStatus: null, isSuperAdmin: false });
          clearUser(); // Clear Sentry user context
          offlineService.saveAuthSession(null);
          return;
        }

        // Update session synchronously
        setAuthState(prev => ({ ...prev, session }));
        offlineService.saveAuthSession(session);

        // Defer async work to avoid deadlock
        if (session?.user) {
          setTimeout(() => {
            if (isMounted.current) fetchProfileAndRole(session.user.id);
          }, 0);
        }
      }
    );

    // 2. Initial load (controls isLoading)
    const initializeAuth = async () => {
      try {
        const { data: sessionData, error } = await supabase.auth.getSession();
        const session = sessionData?.session;

        if (error || !session?.user) {
          if (isMounted.current) {
            setAuthState({ user: null, session: null, isLoading: false, userRole: null, storeId: null, storeName: null, subscriptionStatus: null, isSuperAdmin: false });
          }
          offlineService.saveAuthSession(null);
          return;
        }

        if (isMounted.current) {
          setAuthState(prev => ({ ...prev, session }));
        }
        offlineService.saveAuthSession(session);

        await fetchProfileAndRole(session.user.id);
      } catch (err) {
        console.error("Error during initial auth load:", err);
      } finally {
        if (isMounted.current) {
          setAuthState(prev => ({ ...prev, isLoading: false }));
        }
      }
    };

    initializeAuth();

    return () => {
      authData.subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ ...authState, switchStore }}>
      {children}
    </AuthContext.Provider>
  );
};
