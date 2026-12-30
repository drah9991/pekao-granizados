import { describe, it, expect, vi } from "vitest";
import { fetchComanda, isMissingTable } from "@/hooks/useComanda";

const orders = [
  { id: "o1", created_at: "2026-12-25T10:00:00Z", order_type: "pickup", customers: { name: "Carla" }, order_items: [] },
  { id: "o2", created_at: "2026-12-25T10:05:00Z", order_type: "pickup", customers: null, order_items: [] },
];
const filters: [string, string, unknown][] = [];

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      let start = 0;
      const result = {
        data: table === "orders" ? orders : [{ order_id: "o1", delivered_at: "2026-12-25T10:10:00Z" }],
        error: null,
      };
      const query = {
        select: () => query,
        eq: (column: string, value: unknown) => (filters.push([table, column, value]), query),
        gte: () => query,
        order: () => query,
        range: (from: number) => ((start = from), query),
        then: (resolve: (value: typeof result) => unknown) => resolve({ ...result, data: result.data.slice(start) }),
      };
      return query;
    },
  },
}));
vi.mock("@/context/AuthContext", () => ({ useAuth: () => ({ storeId: "s1" }) }));

describe("comanda", () => {
  it("solo trae ventas pagadas de la sede y marca las entregadas", async () => {
    const result = await fetchComanda("s1");

    expect(filters).toContainEqual(["orders", "status", "completed"]);
    expect(filters).toContainEqual(["orders", "store_id", "s1"]);
    expect(result.map((o) => [o.id, o.customer, Boolean(o.deliveredAt)])).toEqual([
      ["o1", "Carla", true],
      ["o2", null, false],
    ]);
  });

  it("reconoce que falta ejecutar el SQL", () => {
    expect(isMissingTable({ code: "PGRST205" })).toBe(true);
    expect(isMissingTable({ code: "42501" })).toBe(false);
  });
});
