import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { usePOS } from "@/hooks/usePOS";
import { useSyncStore } from "@/store/useSyncStore";

const rpc = vi.fn();
const alerts = { notifyInfo: vi.fn(), notifyWarning: vi.fn(), notifyCritical: vi.fn() };
const channel = { on: vi.fn().mockReturnThis(), subscribe: vi.fn().mockReturnThis() };

vi.mock("@/integrations/supabase/types-extensions", () => ({
  supabaseRpc: (...args: unknown[]) => rpc(...args),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { channel: () => channel, removeChannel: vi.fn() },
}));
vi.mock("@/context/AuthContext", () => ({
  useAuth: () => ({ user: { id: "user-1" }, storeId: "store-1" }),
}));
vi.mock("@/hooks/useTurn", () => ({ useTurn: () => ({ activeTurn: { status: "open" } }) }));
vi.mock("@/hooks/useAlerts", () => ({ useAlerts: () => alerts }));
vi.mock("@/lib/sentry", () => ({ captureError: vi.fn() }));
vi.mock("@/lib/OfflineService", () => ({
  offlineService: {
    getSyncStoreVal: vi.fn().mockResolvedValue(null),
    setSyncStoreVal: vi.fn(),
    removeSyncStoreVal: vi.fn(),
  },
}));

const cart = [{ productId: "prod-1", name: "Granizado", price: 100, quantity: 2 }];

function setup() {
  const queryClient = new QueryClient();
  const invalidate = vi.spyOn(queryClient, "invalidateQueries");
  queryClient.setQueryData(["products-grid", "store-1"], {
    products: [{ id: "prod-1", stock: 10, recipes: [] }],
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => usePOS(), { wrapper });
  return { result, invalidate };
}

const sell = (result: ReturnType<typeof setup>["result"]) =>
  act(() => result.current.processSale(cart, 200, 200, 0, null, "cash", 200, undefined, undefined, undefined, "key-1"));

const queued = (id: string) => ({ id, payload: { idempotency_key: id }, timestamp: "2026-01-01T00:00:00Z" });

describe("usePOS", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    rpc.mockResolvedValue({ error: null, status: 200 });
    useSyncStore.setState({ syncQueue: [], failedQueue: [] });
  });

  it("registra la venta online sin encolarla", async () => {
    const { result } = setup();
    const order = await sell(result);

    expect(order).toMatchObject({ total: 200, change: 0 });
    expect(rpc).toHaveBeenCalledWith("process_sale", {
      sale_data: expect.objectContaining({ idempotency_key: "key-1", store_id: "store-1" }),
    });
    expect(useSyncStore.getState().syncQueue).toHaveLength(0);
  });

  it("el comprobante usa el número de venta que devuelve el servidor", async () => {
    rpc.mockResolvedValue({ data: "44bcfe4a-0000-4000-8000-000000000000", error: null, status: 200 });
    const { result } = setup();
    const order = await sell(result);

    expect(order?.id).toBe("44bcfe4a-0000-4000-8000-000000000000");
  });

  it("encola la venta con la misma clave si la red falla", async () => {
    rpc.mockResolvedValue({ error: { code: "", message: "Failed to fetch" }, status: 0 });
    const { result } = setup();
    const order = await sell(result);

    expect(order?.id).toMatch(/^local-/);
    expect(useSyncStore.getState().syncQueue.map((o) => o.payload.idempotency_key)).toEqual(["key-1"]);
  });

  it("si el servidor rechaza la venta, no la encola y repone el stock optimista", async () => {
    rpc.mockResolvedValue({ error: { code: "P0001", message: "Stock insuficiente" }, status: 400 });
    const { result, invalidate } = setup();
    const order = await sell(result);

    expect(order).toBeNull();
    expect(useSyncStore.getState().syncQueue).toHaveLength(0);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["products-grid", "store-1"] });
  });

  it("al sincronizar conserva la rechazada como fallida y sube las demás", async () => {
    useSyncStore.setState({ syncQueue: [queued("mala"), queued("buena")] });
    rpc.mockImplementation((_name, args: { sale_data: { idempotency_key: string } }) =>
      Promise.resolve(
        args.sale_data.idempotency_key === "mala"
          ? { error: { code: "P0001", message: "Stock insuficiente" }, status: 400 }
          : { error: null, status: 200 },
      ),
    );
    setup();

    await waitFor(() => expect(useSyncStore.getState().syncQueue).toHaveLength(0));
    expect(useSyncStore.getState().failedQueue.map((o) => o.id)).toEqual(["mala"]);
  });

  it("al sincronizar se detiene en un fallo de red sin perder ventas", async () => {
    useSyncStore.setState({ syncQueue: [queued("a"), queued("b")] });
    rpc.mockRejectedValue(new Error("Failed to fetch"));
    setup();

    await waitFor(() => expect(rpc).toHaveBeenCalled());
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(useSyncStore.getState().syncQueue.map((o) => o.id)).toEqual(["a", "b"]);
  });
});
