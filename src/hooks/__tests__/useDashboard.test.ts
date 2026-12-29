import { createElement, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock("@/integrations/supabase/client", async () => {
  const { pagedSupabase } = await import("@/test/pagedSupabase");
  // El doble devuelve las filas en el orden dado: ascendente, como pide el hook.
  const orders = Array.from({ length: 1500 }, (_, i) => ({
    id: `order-${i}`,
    total: 100,
    status: "completed",
    created_at: new Date().toISOString(),
  }));
  const expenses = Array.from({ length: 1100 }, () => ({ amount: 10 }));
  return { supabase: pagedSupabase({ orders, expenses }) };
});

import { useDashboard } from "../useDashboard";

const wrapper = ({ children }: { children: ReactNode }) =>
  createElement(QueryClientProvider, { client: new QueryClient() }, children);

describe("useDashboard", () => {
  it("agrega todas las filas y deja los pedidos recientes primero", async () => {
    const { result } = renderHook(() => useDashboard("store-1"), { wrapper });

    await waitFor(() => expect(result.current.dashboardData).not.toBeNull());
    const data = result.current.dashboardData!;
    expect(data.metrics.revenue.val).toBe(150000);
    expect(data.metrics.expenses.val).toBe(11000);
    expect(data.recentOrders[0].id).toBe("order-1499");
  });
});
