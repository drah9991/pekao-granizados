import { describe, it, expect, vi } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useNotifications } from "@/hooks/useNotifications";

const is = vi.fn();
let onInsert: (payload: { new: unknown }) => void;
const channel = {
  on: vi.fn((_event: string, _filter: unknown, callback: typeof onInsert) => {
    onInsert = callback;
    return channel;
  }),
  subscribe: vi.fn(() => channel),
};
const query = {
  select: () => query,
  eq: () => query,
  is: (...args: unknown[]) => (is(...args), query),
  order: () => query,
  limit: () => Promise.resolve({ data: [], error: null }),
};

vi.mock("@/context/AuthContext", () => ({ useAuth: () => ({ storeId: "store-1" }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { channel: () => channel, removeChannel: vi.fn() },
}));
vi.mock("@/integrations/supabase/types-extensions", () => ({
  typedFrom: { notifications: () => query },
}));

describe("useNotifications", () => {
  it("no muestra ni cuenta los avisos de mezcla", async () => {
    const { result } = renderHook(() => useNotifications());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(is).toHaveBeenCalledWith("metadata->>item_id", null);

    act(() => onInsert({ new: { id: "mix", metadata: { item_id: "i1" } } }));
    expect(result.current.unreadCount).toBe(0);
    expect(result.current.notifications).toEqual([]);

    act(() => onInsert({ new: { id: "prod", metadata: { product_id: "p1" } } }));
    expect(result.current.unreadCount).toBe(1);
  });
});
