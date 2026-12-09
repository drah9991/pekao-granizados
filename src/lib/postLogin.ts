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
  | { kind: "navigate"; path: "/dashboard" }
  /** Cuenta sin rol ni sede: solo entra personal que un administrador dio de alta. */
  | { kind: "not-enabled" };

/**
 * Qué sigue tras autenticar a un usuario: rechazarlo si no es personal habilitado, elegir sede si
 * puede operar en varias, o entrar. Si solo le queda una sede y su perfil apunta a otra, el perfil
 * se actualiza a esa.
 */
export async function resolvePostLogin(client: PostLoginClient, userId: string): Promise<PostLoginResult> {
  const [{ data: allStores }, { data: profile }, { data: roleRow }] = await Promise.all([
    client.from("stores").select("id, name, address").order("name", { ascending: true }),
    // is_superadmin existe en la base pero no en types.ts: se pide con "*".
    client.from("profiles").select("*").eq("id", userId).maybeSingle(),
    client.from("user_roles").select("role").eq("user_id", userId).maybeSingle(),
  ]);

  const userRole = roleRow?.role ?? null;
  const isSuperAdmin = profile != null && "is_superadmin" in profile && profile.is_superadmin === true;

  // Registro público, primer acceso con Google o cliente de la app móvil: nada que hacer en el POS.
  if (!userRole && !isSuperAdmin && !profile?.store_id) {
    return { kind: "not-enabled" };
  }

  const stores = storesForLogin(allStores ?? [], { userRole, isSuperAdmin, profileStoreId: profile?.store_id });

  if (stores.length > 1) return { kind: "choose-store", stores };
  if (stores.length === 1 && stores[0].id !== profile?.store_id) {
    await client.from("profiles").update({ store_id: stores[0].id }).eq("id", userId);
  }
  return { kind: "navigate", path: "/dashboard" };
}
