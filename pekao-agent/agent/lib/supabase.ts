import { createClient } from "@supabase/supabase-js";

/** Se crea al ejecutar la tool (no al importar): `eve build` no necesita credenciales. */
export function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en el entorno del agente.");
  }
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
