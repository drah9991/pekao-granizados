const PAGE_SIZE = 1000;

/**
 * Lee todas las filas de una consulta por tramos: PostgREST corta en `max_rows` (1000 por
 * defecto) sin avisar. Avanza según lo recibido y para con un tramo vacío, así también
 * funciona si el servidor tiene un tope menor que PAGE_SIZE.
 *
 * La consulta necesita un orden estable y ascendente (terminado en `id`): así las filas
 * nuevas caen al final y no desplazan los tramos ya leídos.
 *
 * Ante un error no devuelve datos parciales.
 */
export async function fetchAllRows<T, E>(
  page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: E | null }>,
): Promise<{ data: T[] | null; error: E | null }> {
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await page(rows.length, rows.length + PAGE_SIZE - 1);
    if (error) return { data: null, error };
    if (!data?.length) return { data: rows, error: null };
    rows.push(...data);
  }
}
