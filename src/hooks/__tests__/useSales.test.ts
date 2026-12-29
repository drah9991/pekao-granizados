import { createElement, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn(), info: vi.fn() } }));
vi.mock("@/utils/audio", () => ({ playNewOrderSound: vi.fn(), forceAudioUnlock: vi.fn() }));
vi.mock("@/integrations/supabase/client", async () => {
  const { pagedSupabase } = await import("@/test/pagedSupabase");
  const orders = Array.from({ length: 1500 }, (_, i) => ({
    id: `order-${i}`,
    total: 100,
    status: i < 1200 ? "completed" : "cancelled",
  }));
  return { supabase: pagedSupabase({ orders, profiles: [{ store_id: "store-1" }] }) };
});

import { useSales } from "../useSales";

const wrapper = ({ children }: { children: ReactNode }) =>
  createElement(QueryClientProvider, { client: new QueryClient() }, children);

describe("useSales", () => {
  it("calcula KPIs y paginación con más de 1000 órdenes", async () => {
    const { result } = renderHook(() => useSales(), { wrapper });

    await waitFor(() => expect(result.current.totalRecords).toBe(1500));
    expect(result.current.stats).toMatchObject({ totalRevenue: 120000, completedCount: 1200 });
    expect(result.current.statusCounts).toMatchObject({ all: 1500, cancelled: 300 });
  });
});
