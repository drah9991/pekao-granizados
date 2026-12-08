import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { resolvePostLogin, type PostLoginClient, type PostLoginResult, type StoreOption } from "@/lib/postLogin";

export type { StoreOption };

/** Google devuelve al usuario aquí; Auth.tsx termina el acceso al ver el parámetro. */
export const GOOGLE_RETURN_PARAM = "oauth";
const GOOGLE_RETURN_PATH = `/auth?${GOOGLE_RETURN_PARAM}=google`;

export function useAuthPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Multi-store selection modal state
  const [storeModalIsOpen, setStoreModalIsOpen] = useState(false);
  const [availableStores, setAvailableStores] = useState<StoreOption[]>([]);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const loginClientRef = useRef<PostLoginClient>(supabase);

  const applyPostLogin = (result: PostLoginResult, userId: string, validatedMessage: string) => {
    if (result.kind === "choose-store") {
      setAvailableStores(result.stores);
      setPendingUserId(userId);
      setStoreModalIsOpen(true);
      toast.success(`${validatedMessage} Elige tu sucursal para continuar.`);
      return;
    }
    toast.success("¡Bienvenido al sistema!");
    navigate(result.path);
  };

  /** Lleva a Google. Sin error el navegador sale de la app, así que la carga queda activa. */
  const handleGoogleLogin = async () => {
    setIsLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}${GOOGLE_RETURN_PATH}` },
    });
    if (error) {
      console.error("Error starting Google sign-in:", error);
      toast.error("No se pudo iniciar sesión con Google: " + error.message);
      setIsLoading(false);
    }
  };

  /**
   * Al volver de Google: la sesión llega en la URL y supabase-js la guarda. Con Google la sesión
   * siempre se recuerda (la casilla "recordarme" solo aplica al acceso con contraseña).
   */
  const completeOAuthLogin = async () => {
    const query = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const oauthError = query.get("error_description") ?? hash.get("error_description");
    if (oauthError) {
      toast.error("Google no completó el acceso: " + oauthError);
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      const user = data.session?.user;
      if (!user) {
        toast.error("No se recibió la sesión de Google. Intenta de nuevo.");
        return;
      }
      loginClientRef.current = supabase;
      const result = await resolvePostLogin(supabase, user.id, { sendNewAccountsToOnboarding: true });
      applyPostLogin(result, user.id, "Cuenta de Google validada.");
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error desconocido";
      console.error("Error completing Google sign-in:", error);
      toast.error("Error al iniciar sesión con Google: " + msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      let clientToUse = supabase;
      if (!rememberMe) {
        clientToUse = createClient<Database>(
          import.meta.env.VITE_SUPABASE_URL,
          import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          {
            auth: {
              storage: sessionStorage,
              persistSession: true,
              autoRefreshToken: true,
            }
          }
        );
      }

      const { data: authData, error } = await clientToUse.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      const user = authData?.user;
      if (!user) {
        toast.success("¡Bienvenido al sistema!");
        navigate("/dashboard");
        return true;
      }
      // La sesión vive en clientToUse (con "recordarme" apagado no es el cliente global).
      loginClientRef.current = clientToUse;
      applyPostLogin(await resolvePostLogin(clientToUse, user.id), user.id, "Credenciales validadas.");
      return true;
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error desconocido";
      console.error("Error logging in:", error);
      toast.error("Error al iniciar sesión: " + msg);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectStoreAndProceed = async (storeId: string) => {
    setIsLoading(true);
    try {
      if (pendingUserId) {
        const { error } = await loginClientRef.current
          .from("profiles")
          .update({ store_id: storeId })
          .eq("id", pendingUserId);
        if (error) throw error;
      }
      toast.success("Sucursal conectada con éxito.");
      setStoreModalIsOpen(false);
      navigate("/dashboard");
    } catch (err: unknown) {
      console.error("Error selecting store:", err);
      toast.error("Error al seleccionar la sucursal.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (email: string, password: string, fullName: string) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (error) throw error;

      if (!data.user) {
        toast.info("¡Cuenta creada! Por favor, revisa tu correo para verificarla.");
        navigate("/auth"); 
        return true;
      }

      toast.success("¡Cuenta creada exitosamente!");
      navigate("/onboarding"); 
      return true;
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error desconocido";
      console.error("Error signing up:", error);
      toast.error("Error al crear cuenta: " + msg);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    rememberMe,
    setRememberMe,
    storeModalIsOpen,
    setStoreModalIsOpen,
    availableStores,
    handleSelectStoreAndProceed,
    handleLogin,
    handleSignup,
    handleGoogleLogin,
    completeOAuthLogin,
  };
}
