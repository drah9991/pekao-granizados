/** Mensajes de una petición que no llegó a completarse (Safari, Chrome, Firefox). */
const NETWORK_MESSAGES = /load failed|failed to fetch|networkerror/i;

export function isNetworkError(error: unknown): boolean {
  const message = (error as { message?: unknown } | null | undefined)?.message;
  return typeof message === "string" && NETWORK_MESSAGES.test(message);
}

/**
 * Repite una lectura de Supabase que falló por la red, con espera creciente.
 * Solo para lecturas: repetir una escritura podría duplicarla.
 */
export async function withNetworkRetry<T extends { error: unknown }>(
  read: () => PromiseLike<T>,
  delaysMs: number[] = [500, 1500, 3000],
): Promise<T> {
  let result = await read();
  for (const delay of delaysMs) {
    if (!isNetworkError(result.error)) break;
    await new Promise((resolve) => setTimeout(resolve, delay));
    result = await read();
  }
  return result;
}
