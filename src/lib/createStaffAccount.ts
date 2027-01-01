import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database, Enums } from "@/integrations/supabase/types";

type Client = SupabaseClient<Database>;

export interface NewStaffAccount {
  email: string;
  password: string;
  name: string;
  storeId: string;
  documentId?: string;
  consentHabeasData?: boolean;
  role: Enums<"app_role">;
}

/**
 * Cliente aparte para el registro: con la confirmación de correo apagada, `signUp` devuelve la
 * sesión del usuario nuevo, y en el cliente global esa sesión reemplazaría la del administrador.
 * Entonces el perfil y el rol se escribían como el usuario nuevo, la base los rechazaba y la
 * cuenta quedaba sin sede ni rol: al entrar, el login la cerraba por "no habilitada".
 */
export function createSignUpClient(): Client {
  return createClient<Database>(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
        storageKey: "pekao-staff-signup",
      },
    },
  );
}

export const ACCOUNT_EXISTS_MESSAGE = "Ya existe una cuenta con ese correo.";

/**
 * Da de alta a un empleado: crea la cuenta con `signUpClient` y asigna sede y rol con `adminClient`,
 * que conserva la sesión del administrador.
 */
export async function createStaffAccount(
  adminClient: Client,
  account: NewStaffAccount,
  signUpClient: Client = createSignUpClient(),
): Promise<string> {
  const { data, error } = await signUpClient.auth.signUp({
    email: account.email,
    password: account.password,
    options: { data: { name: account.name } },
  });
  if (error) throw error;

  const newUser = data.user;
  // Con un correo ya registrado, Supabase responde un usuario sin identidades en vez de un error.
  if (!newUser || (Array.isArray(newUser.identities) && newUser.identities.length === 0)) {
    throw new Error(ACCOUNT_EXISTS_MESSAGE);
  }

  const { error: profileErr } = await adminClient
    .from("profiles")
    .update({
      store_id: account.storeId,
      document_id: account.documentId,
      consent_habeas_data: account.consentHabeasData,
    })
    .eq("id", newUser.id);
  if (profileErr) throw profileErr;

  const { error: roleErr } = await adminClient
    .from("user_roles")
    .insert({ user_id: newUser.id, role: account.role });
  if (roleErr) throw roleErr;

  return newUser.id;
}
