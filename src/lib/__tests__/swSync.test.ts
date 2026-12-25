import { describe, it, expect, vi, beforeAll, beforeEach } from "vitest";

const QUEUE = "oasis-eon-sync-queue";
const store = new Map<string, unknown>();
const posted = vi.fn();
const listeners: Record<string, (event: unknown) => void> = {};

vi.mock("workbox-precaching", () => ({ precacheAndRoute: vi.fn() }));
vi.mock("workbox-routing", () => ({ registerRoute: vi.fn() }));
vi.mock("workbox-strategies", () => ({ CacheFirst: class {} }));
vi.mock("workbox-expiration", () => ({ ExpirationPlugin: class {} }));
vi.mock("workbox-cacheable-response", () => ({ CacheableResponsePlugin: class {} }));
vi.mock("idb", () => ({
  openDB: async () => ({
    get: async (_: string, key: string) => store.get(key),
    put: async (_: string, value: unknown, key: string) => void store.set(key, value),
  }),
}));

const order = (id: string) => ({ id, payload: { idempotency_key: id } });
const state = () => JSON.parse(store.get(QUEUE) as string).state;
const ids = (list: { id: string }[]) => list.map((o) => o.id);
const rejected = () =>
  new Response(JSON.stringify({ code: "P0001", message: "Stock insuficiente" }), { status: 400 });

async function sync() {
  let done: Promise<void> | undefined;
  listeners.sync({ tag: "sync-orders", waitUntil: (p: Promise<void>) => (done = p) });
  await done;
}

describe("sincronización del service worker", () => {
  const fetchMock = vi.fn();

  beforeAll(async () => {
    vi.stubGlobal("self", {
      __WB_MANIFEST: [],
      addEventListener: (type: string, fn: (event: unknown) => void) => (listeners[type] = fn),
      clients: { matchAll: async () => [{ postMessage: posted }] },
    });
    await import("@/sw");
  });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", fetchMock);
    store.clear();
    store.set(QUEUE, JSON.stringify({ state: { syncQueue: [order("a"), order("b")], failedQueue: [] } }));
    store.set("auth-session", { accessToken: "t", supabaseUrl: "http://db", supabaseKey: "k" });
  });

  it("conserva la venta rechazada como fallida y sube la siguiente", async () => {
    fetchMock.mockResolvedValueOnce(rejected()).mockResolvedValueOnce(new Response("{}"));
    await sync();

    expect(state().syncQueue).toEqual([]);
    expect(ids(state().failedQueue)).toEqual(["a"]);
    expect(posted).toHaveBeenCalledWith(expect.objectContaining({ successCount: 1, failedCount: 1 }));
  });

  it("sin red no pierde ni reordena ventas", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    await sync();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(ids(state().syncQueue)).toEqual(["a", "b"]);
  });

  it("no borra una venta encolada mientras sincroniza", async () => {
    fetchMock.mockImplementation(async () => {
      const current = state();
      if (!ids(current.syncQueue).includes("c")) current.syncQueue.push(order("c"));
      store.set(QUEUE, JSON.stringify({ state: current }));
      return new Response("{}");
    });
    await sync();

    expect(ids(state().syncQueue)).toEqual(["c"]);
  });
});
