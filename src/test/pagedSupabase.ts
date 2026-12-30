import { vi } from "vitest";

/** Doble de Supabase que, como PostgREST, nunca devuelve más de `maxRows` filas por consulta. */
export function pagedSupabase(tables: Record<string, Record<string, unknown>[]>, maxRows = 1000) {
  const from = (table: string) => {
    let start = 0;
    let end = Infinity;
    let single = false;
    const builder: Record<string, unknown> = {
      range: (a: number, b: number) => {
        start = a;
        end = b;
        return builder;
      },
      single: () => {
        single = true;
        return builder;
      },
      then: (resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) => {
        const rows = (tables[table] ?? []).slice(start, Math.min(end + 1, start + maxRows));
        return Promise.resolve({ data: single ? (rows[0] ?? null) : rows, error: null }).then(resolve, reject);
      },
    };
    for (const method of ["select", "eq", "in", "gte", "lte", "order"]) builder[method] = () => builder;
    return builder;
  };
  const channel = { on: () => channel, subscribe: () => channel };

  return {
    from: vi.fn(from),
    channel: () => channel,
    removeChannel: vi.fn(),
    auth: { getUser: async () => ({ data: { user: { id: "u1" } } }) },
  };
}
