import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { EventAlerts } from "@/components/EventAlerts";
import { isSoundOn, toggleSound } from "@/lib/sounds";

const playSound = vi.hoisted(() => vi.fn());
let onInsert: (payload: { new: unknown }) => void;
const handlers: Record<string, typeof onInsert> = {};
const channel = {
  on: vi.fn((_e: string, filter: { table: string }, callback: typeof onInsert) => {
    handlers[filter.table] = callback;
    onInsert = handlers.orders;
    return channel;
  }),
  subscribe: vi.fn(() => channel),
};

vi.mock("@/lib/sounds", async (original) => ({ ...(await original<object>()), playSound }));
vi.mock("@/context/AuthContext", () => ({ useAuth: () => ({ storeId: "s1", user: { id: "yo" } }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { channel: () => channel, removeChannel: vi.fn() } }));
vi.mock("sonner", () => ({ toast: { info: vi.fn(), success: vi.fn(), warning: vi.fn() } }));

const order = (created_by: string, status = "completed") => ({ new: { id: "abc", status, created_by } });

describe("avisos de eventos", () => {
  beforeEach(() => {
    localStorage.clear();
    playSound.mockClear();
  });

  it("suena con pedidos de otra persona, no con los propios ni los sin pagar", () => {
    render(
      <MemoryRouter initialEntries={["/pos"]}>
        <EventAlerts />
      </MemoryRouter>,
    );
    act(() => onInsert(order("yo")));
    act(() => onInsert(order("otro", "pending")));
    expect(playSound).not.toHaveBeenCalled();

    act(() => onInsert(order("otro")));
    expect(playSound).toHaveBeenCalledWith("order");
  });

  it("la entrega de otra persona suena distinto al pedido", () => {
    render(
      <MemoryRouter initialEntries={["/pos"]}>
        <EventAlerts />
      </MemoryRouter>,
    );
    act(() => handlers.order_deliveries({ new: { order_id: "abc", delivered_by: "yo" } }));
    expect(playSound).not.toHaveBeenCalled();
    act(() => handlers.order_deliveries({ new: { order_id: "abc", delivered_by: "otro" } }));
    expect(playSound).toHaveBeenCalledWith("delivery");
  });

  it("avisa al perder la conexión", () => {
    render(
      <MemoryRouter>
        <EventAlerts />
      </MemoryRouter>,
    );
    act(() => void window.dispatchEvent(new Event("offline")));
    expect(playSound).toHaveBeenCalledWith("warning");
  });

  it("el silencio se recuerda", () => {
    expect(isSoundOn()).toBe(true);
    toggleSound();
    expect(isSoundOn()).toBe(false);
  });
});
