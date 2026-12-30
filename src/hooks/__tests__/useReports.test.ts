import { describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

vi.mock("sonner", () => ({ toast: { error: vi.fn(), info: vi.fn(), success: vi.fn() } }));
vi.mock("@/integrations/supabase/client", async () => {
  const { pagedSupabase } = await import("@/test/pagedSupabase");
  const order = (i: number, status: string) => ({
    id: `order-${i}`,
    created_at: "2026-12-10T12:00:00Z",
    total: 100,
    subtotal: 100,
    status,
    payment: { method: "cash" },
  });
  const orders = Array.from({ length: 1500 }, (_, i) => order(i, i < 1200 ? "completed" : "cancelled"));
  const movements = [{ created_at: "2026-12-10T12:00:00Z", type: "entry", qty: 3, user_id: "u1", products: { name: "vaso" } }];
  const profiles = [{ id: "u1", name: "Ana" }];
  return { supabase: pagedSupabase({ orders, movements, profiles }) };
});

import { useReports } from "../useReports";

describe("useReports: movimientos", () => {
  it("muestra quién hizo el movimiento sin depender de la relación en la base", async () => {
    const { result } = renderHook(() => useReports("store-1"));
    act(() => result.current.setReportType("movements"));
    await act(() => result.current.handleLoadPreview());

    expect(result.current.previewData).toEqual([expect.objectContaining({ Producto: "VASO", Usuario: "Ana" })]);
  });
});

describe("useReports: ventas", () => {
  it("suma más de 1000 órdenes y no cuenta las anuladas", async () => {
    const { result } = renderHook(() => useReports("store-1"));
    await act(() => result.current.handleLoadPreview());

    expect(result.current.previewData).toHaveLength(1500);
    expect(result.current.summary).toMatchObject({ total: 120000, count: 1200 });
    expect(result.current.summary?.secondary).toContain("ANULADAS: 300");
  });

  it("los totales agrupados no incluyen anuladas", async () => {
    const { result } = renderHook(() => useReports("store-1"));
    act(() => result.current.setGroupBy("payment"));
    await act(() => result.current.handleLoadPreview());

    expect(result.current.previewData).toEqual([expect.objectContaining({ Metodo_Pago: "cash", Total: 120000 })]);
  });
});
