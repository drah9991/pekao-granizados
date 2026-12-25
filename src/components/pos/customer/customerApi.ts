import { supabase } from "@/integrations/supabase/client";
import type { TablesInsert } from "@/integrations/supabase/types";

export interface Customer {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  document_id: string | null;
}

export interface NewCustomerInput {
  name: string;
  documentId: string;
  phone: string;
  email: string;
  /** Autorización de tratamiento de datos (Ley 1581). */
  consentHabeasData: boolean;
}

const CUSTOMER_COLUMNS = "id, name, phone, email, document_id";
export const MIN_SEARCH_LENGTH = 2;
const MAX_RESULTS = 5;

/** Cliente sin registrar ("Continuar sin registrar cliente"). */
export const UNREGISTERED_CUSTOMER: Customer = {
  id: "generic",
  name: "Consumidor Final",
  phone: null,
  email: null,
  document_id: null,
};

/**
 * Convierte el texto del cajero en un valor seguro para `ilike` dentro de `.or()` de PostgREST.
 * Escapa los comodines de LIKE (`%`, `_`, `\\`) para que se busquen literalmente y envuelve el
 * patrón en comillas dobles: así una coma, un punto o un paréntesis no rompen el filtro.
 */
export function toIlikeOrValue(term: string): string {
  const likeEscaped = term.replace(/[\\%_]/g, (c) => `\\${c}`);
  const quoted = `%${likeEscaped}%`.replace(/[\\"]/g, (c) => `\\${c}`);
  return `"${quoted}"`;
}

/** Busca por nombre, teléfono o documento (máx. 5). */
export async function searchCustomers(query: string): Promise<Customer[]> {
  const term = query.trim();
  if (term.length < MIN_SEARCH_LENGTH) return [];

  const pattern = toIlikeOrValue(term);

  const { data, error } = await supabase
    .from("customers")
    .select(CUSTOMER_COLUMNS)
    .or(
      ["name", "phone", "document_id"].map((column) => `${column}.ilike.${pattern}`).join(","),
    )
    .limit(MAX_RESULTS);

  if (error) throw error;
  return data || [];
}

type CustomerInsert = TablesInsert<"customers">;

/**
 * Inserta un cliente con su sede. Producción exige `customers.store_id`; staging no
 * tiene la columna y responde PGRST204, así que ahí se reintenta sin ella.
 */
export async function insertCustomer(row: CustomerInsert, storeId?: string | null) {
  const insert = (values: CustomerInsert) =>
    supabase.from("customers").insert([values]).select(CUSTOMER_COLUMNS).single();

  if (!storeId) return insert(row);
  const result = await insert({ ...row, store_id: storeId } as CustomerInsert);
  return result.error?.code === "PGRST204" ? insert(row) : result;
}

/** Crea el cliente con los campos recortados; los opcionales vacíos se guardan como null. */
export async function createCustomer(input: NewCustomerInput, storeId?: string | null): Promise<Customer> {
  const { data, error } = await insertCustomer(
    {
      name: input.name.trim(),
      phone: input.phone.trim() || null,
      email: input.email.trim() || null,
      document_id: input.documentId.trim() || null,
      consent_habeas_data: input.consentHabeasData,
    },
    storeId,
  );

  if (error) throw error;
  return data;
}
