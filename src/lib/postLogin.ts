import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { storesForLogin } from "@/lib/permissions";

export type PostLoginClient = SupabaseClient<Database>;

export interface StoreOption {
  id: string;
  name: string;
  address?: string | null;
  city?: string | null;
}

export type PostLoginResult =
  | { kind: "choose-store"; stores: StoreOption[] }
  | { kind: "navigate"; path: "/dashboard" | "/onboarding" };

interface PostLoginOptions {
  /**
   * Una cuenta sin rol ni sede va a /onboarding, como tras el registro por correo. Se usa al volver
   * de Google, donde el primer acceso también es el alta. El acceso con contraseña no lo activa.
   */
  sendNewAccountsToOnboarding?: boolean;
}

/**
 * Qué sigue tras autenticar a un usuario: elegir sede si puede operar en varias, o entrar. Si solo
 * le queda una sede y su perfil apunta a otra, el perfil se actualiza a esa.
 */
export async function resolvePostLogin(
  client: PostLoginClient,
  userId: string,
  { sendNewAccountsToOnboarding = false }: PostLoginOptions = {},
): Promise<PostLoginResult> {
  const [{ data: allStores }, { data: profile }, { data: roleRow }] = await Promise.all([
    client.from("stores").select("id, name, address").order("name", { ascending: true }),
    // is_superadmin existe en la base pero no en types.ts: se pide con "*".
    client.from("profiles").select("*").eq("id", userId).maybeSingle(),
    client.from("user_roles").select("role").eq("user_id", userId).maybeSingle(),
  ]);

  const userRole = roleRow?.role ?? null;
  const isSuperAdmin = profile != null && "is_superadmin" in profile && profile.is_superadmin === true;

  if (sendNewAccountsToOnboarding && !userRole && !isSuperAdmin && !profile?.store_id) {
    return { kind: "navigate", path: "/onboarding" };
  }

  const stores = storesForLogin(allStores ?? [], { userRole, isSuperAdmin, profileStoreId: profile?.store_id });

  if (stores.length > 1) return { kind: "choose-store", stores };
  if (stores.length === 1 && stores[0].id !== profile?.store_id) {
    await client.from("profiles").update({ store_id: stores[0].id }).eq("id", userId);
  }
  return { kind: "navigate", path: "/dashboard" };
}
