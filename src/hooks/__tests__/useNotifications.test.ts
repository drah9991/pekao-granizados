import { describe, it, expect, vi } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useNotifications } from "@/hooks/useNotifications";

let onInsert: (payload: { new: unknown }) => void;
const channel = {
  on: vi.fn((_event: string, _filter: unknown, callback: typeof onInsert) => {
    onInsert = callback;
    return channel;
  }),
  subscribe: vi.fn(() => channel),
};
const stored = [
  { id: "vieja-mezcla", is_read: false, metadata: { item_id: "mezcla" } },
  { id: "vasos", is_read: false, metadata: { item_id: "vasos" } },
];
const query = {
  select: () => query,
  eq: () => query,
  order: () => query,
  limit: () => Promise.resolve({ data: stored, error: null }),
};
const mixtures = {
  select: () => mixtures,
  eq: () => mixtures,
  then: (resolve: (value: unknown) => unknown) => resolve({ data: [{ id: "mezcla" }], error: null }),
};

vi.mock("@/context/AuthContext", () => ({ useAuth: () => ({ storeId: "store-1" }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => mixtures, channel: () => channel, removeChannel: vi.fn() },
}));
vi.mock("@/integrations/supabase/types-extensions", () => ({
  typedFrom: { notifications: () => query },
}));

describe("useNotifications", () => {
  it("oculta los avisos de mezcla y conserva los de otros insumos", async () => {
    const { result } = renderHook(() => useNotifications());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.notifications.map((n) => n.id)).toEqual(["vasos"]);
    expect(result.current.unreadCount).toBe(1);

    act(() => onInsert({ new: { id: "nueva-mezcla", metadata: { item_id: "mezcla" } } }));
    expect(result.current.unreadCount).toBe(1);

    act(() => onInsert({ new: { id: "producto", metadata: { product_id: "p1" } } }));
    expect(result.current.unreadCount).toBe(2);
  });
});
