import { beforeEach, describe, expect, it, vi } from "vitest";

const orSpy = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        or: (filter: string) => {
          orSpy(filter);
          return { limit: () => Promise.resolve({ data: [], error: null }) };
        },
      }),
    }),
  },
}));

import { searchCustomers, toIlikeOrValue } from "../customerApi";

describe("toIlikeOrValue", () => {
  it("envuelve el patrón en comillas para que comas y paréntesis no rompan el filtro", () => {
    expect(toIlikeOrValue("Pérez, Ana (mamá)")).toBe('"%Pérez, Ana (mamá)%"');
  });

  it("escapa los comodines de LIKE para buscarlos literalmente", () => {
    expect(toIlikeOrValue("50%_off")).toBe('"%50\\\\%\\\\_off%"');
  });

  it("escapa comillas dobles y barras invertidas", () => {
    expect(toIlikeOrValue('a"b')).toBe('"%a\\"b%"');
    expect(toIlikeOrValue("a\\b")).toBe('"%a\\\\\\\\b%"');
  });
});

describe("searchCustomers", () => {
  beforeEach(() => orSpy.mockClear());

  it("no consulta con menos de 2 caracteres", async () => {
    expect(await searchCustomers(" a ")).toEqual([]);
    expect(orSpy).not.toHaveBeenCalled();
  });

  it("usa el texto recortado en las tres columnas", async () => {
    await searchCustomers("  Ana, G  ");
    expect(orSpy).toHaveBeenCalledWith(
      'name.ilike."%Ana, G%",phone.ilike."%Ana, G%",document_id.ilike."%Ana, G%"',
    );
  });
});
