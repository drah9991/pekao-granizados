import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useInventory } from "@/hooks/useInventory";

const inserted: Record<string, Record<string, unknown>[]> = { movements: [], expenses: [] };
let failProduct: string | null = null;

const products = [
  { id: "p1", name: "Vaso", cost: 100 },
  { id: "p2", name: "Pitillo", cost: 50 },
];

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      const list = { data: table === "products" ? products : [], error: null };
      const query = {
        select: () => query,
        eq: () => query,
        order: () => query,
        update: () => query,
        maybeSingle: async () => ({ data: null, error: null }),
        insert: async (row: Record<string, unknown>) => {
          if (row.product_id === failProduct) return { error: { message: "sin conexión" } };
          inserted[table]?.push(row);
          return { error: null };
        },
        then: (resolve: (value: typeof list) => unknown) => resolve(list),
      };
      return query;
    },
  },
}));
const auth = { storeId: "store-1", user: { id: "user-1" } };
vi.mock("@/context/AuthContext", () => ({ useAuth: () => auth }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn() } }));

describe("useInventory: reintento de un movimiento a medias", () => {
  beforeEach(() => {
    localStorage.clear();
    inserted.movements = [];
    inserted.expenses = [];
  });

  it("registra el gasto por el total completo, sin duplicar ítems", async () => {
    const { result } = renderHook(() => useInventory());
    await waitFor(() => expect(result.current.allProducts).toHaveLength(2));

    for (const id of ["p1", "p2"]) {
      act(() => {
        result.current.setSelectedProductForItem(id);
        result.current.setItemQty("1");
      });
      act(() => result.current.handleAddItemToMovement());
    }
    act(() => result.current.setSaleDeCaja(true));

    failProduct = "p2";
    await act(() => result.current.handleSaveMovement());
    expect(result.current.addedItems.map((i) => i.productId)).toEqual(["p2"]);
    expect(result.current.calculatedPurchaseTotal).toBe(150);

    failProduct = null;
    await act(() => result.current.handleSaveMovement());

    expect(inserted.movements.map((m) => m.product_id)).toEqual(["p1", "p2"]);
    expect(inserted.expenses).toEqual([expect.objectContaining({ amount: 150, expense_date: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) })]);
    expect(result.current.calculatedPurchaseTotal).toBe(0);
    expect(localStorage.length).toBe(0);
  });
});
