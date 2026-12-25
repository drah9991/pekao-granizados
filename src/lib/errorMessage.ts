/** Los errores de Supabase son objetos con `message`, no instancias de Error. */
export function errorMessage(error: unknown): string {
  const message = (error as { message?: unknown } | null | undefined)?.message;
  return typeof message === "string" && message ? message : "Error desconocido";
}
