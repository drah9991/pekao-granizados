import { describe, expect, it } from "vitest";
import { fetchAllRows } from "../fetchAllRows";

const source = (total: number, cap: number) => async (from: number, to: number) => ({
  data: Array.from({ length: total }, (_, i) => i).slice(from, Math.min(to + 1, from + cap)),
  error: null,
});

describe("fetchAllRows", () => {
  it.each([
    [0, 1000],
    [1000, 1000],
    [2345, 1000],
    [1200, 500], // tope del servidor menor que el tramo pedido
  ])("lee las %i filas con tope %i", async (total, cap) => {
    const { data } = await fetchAllRows(source(total, cap));
    expect(data).toHaveLength(total);
    expect(new Set(data).size).toBe(total);
  });

  it("no devuelve datos parciales si un tramo falla", async () => {
    const result = await fetchAllRows(async (from) =>
      from === 0 ? { data: [1], error: null } : { data: null, error: "fallo" },
    );
    expect(result).toEqual({ data: null, error: "fallo" });
  });
});
