import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CartItem } from "@/lib/pos-types";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn() } }));

import { toast } from "sonner";
import { useSplitBill } from "../useSplitBill";

const FRESA = { id: "c1", name: "Fresa", productId: "p1", price: 6000, quantity: 2 } as CartItem;
const MORA = { id: "c2", name: "Mora", productId: "p2", price: 4000, quantity: 1 } as CartItem;
const CART = [FRESA, MORA]; // subtotal 16.000

const processSale = vi.fn();

function renderSplit({ subtotal = 16000, discount = 0, total = 16000, cart = CART } = {}) {
  return renderHook(() => useSplitBill(true, cart, subtotal, discount, total, null, processSale));
}

describe("useSplitBill", () => {
  beforeEach(() => {
    processSale.mockReset();
    processSale.mockResolvedValue({ id: "order-1", created_at: "2026-11-22T10:00:00Z" });
    vi.mocked(toast.error).mockReset();
  });

  describe("partes iguales", () => {
    it("starts with two equal parts", () => {
      const { result } = renderSplit();
      expect(result.current.evenClients.map((c) => c.amount)).toEqual([8000, 8000]);
    });

    it("lets the last part absorb rounding", () => {
      const { result } = renderSplit({ subtotal: 10001, total: 10001 });
      act(() => result.current.handleEvenCountChange(1));
      expect(result.current.evenClients.map((c) => c.amount)).toEqual([3334, 3334, 3333]);
    });

    it("keeps between 2 and 10 parts", () => {
      const { result } = renderSplit();
      act(() => result.current.handleEvenCountChange(-1));
      expect(result.current.evenCount).toBe(2);
      for (let i = 0; i < 12; i++) act(() => result.current.handleEvenCountChange(1));
      expect(result.current.evenCount).toBe(10);
    });

    it("splits each item quantity between the parts", () => {
      const { result } = renderSplit();
      expect(result.current.evenClients[0].items.map((i) => i.quantity)).toEqual([1, 0.5]);
    });
  });

  describe("por artículos", () => {
    it("assigns units, tracks what is left and spreads the discount by share", () => {
      const { result } = renderSplit({ discount: 1600, total: 14400 });
      act(() => result.current.setSplitMode("items"));
      act(() => result.current.handleAdjustItemQuantity(0, "c1", 1));
      act(() => result.current.handleAdjustItemQuantity(0, "c1", 1));

      expect(result.current.getUnassignedQuantity("c1", result.current.itemsClients)).toBe(0);
      expect(result.current.isEverythingAssigned).toBe(false);
      // 12.000 de 16.000 = 75 % del descuento de 1.600.
      expect(result.current.itemsClients[0]).toMatchObject({ subtotal: 12000, discount: 1200, amount: 10800 });

      act(() => result.current.handleAdjustItemQuantity(1, "c2", 1));
      expect(result.current.isEverythingAssigned).toBe(true);
    });

    // Antes, entrar al modo con los dos clientes vacíos daba la cuenta por pagada sin cobrar nada,
    // y "Nueva venta / Finalizar" vaciaba el carrito.
    it("is not settled before any client pays", () => {
      const { result } = renderSplit();
      act(() => result.current.setSplitMode("items"));
      expect(result.current.isFullySettled).toBe(false);
    });

    it("is settled once every client with products has paid", async () => {
      const { result } = renderSplit();
      act(() => result.current.setSplitMode("items"));
      act(() => result.current.handleAdjustItemQuantity(1, "c1", 1));
      act(() => result.current.handleAdjustItemQuantity(1, "c1", 1));
      act(() => result.current.handleAdjustItemQuantity(1, "c2", 1));
      act(() => result.current.handleOpenPayment(1));
      await act(() => result.current.handleConfirmClientPayment());

      // El cliente 1 quedó sin productos: no se le cobra y no impide cerrar la cuenta.
      expect(result.current.isFullySettled).toBe(true);
    });

    it("is not settled while units remain unassigned", async () => {
      const { result } = renderSplit();
      act(() => result.current.setSplitMode("items"));
      act(() => result.current.handleAdjustItemQuantity(0, "c1", 1));
      act(() => result.current.handleAdjustItemQuantity(0, "c1", 1));
      act(() => result.current.handleAdjustItemQuantity(1, "c2", 1));
      act(() => result.current.handleOpenPayment(0));
      await act(() => result.current.handleConfirmClientPayment());
      // Se devuelve la mora: queda una unidad sin cobrar a nadie.
      act(() => result.current.handleAdjustItemQuantity(1, "c2", -1));

      expect(result.current.isFullySettled).toBe(false);
    });

    it("does not assign more units than the cart has", () => {
      const { result } = renderSplit();
      act(() => result.current.setSplitMode("items"));
      act(() => result.current.handleAdjustItemQuantity(0, "c2", 1));
      act(() => result.current.handleAdjustItemQuantity(1, "c2", 1));
      expect(result.current.itemsClients[1].items).toEqual([]);
    });

    it("allows up to six clients and renumbers them after removing one", () => {
      const { result } = renderSplit();
      act(() => result.current.setSplitMode("items"));
      for (let i = 0; i < 5; i++) act(() => result.current.handleAddClient());
      expect(result.current.itemsClients).toHaveLength(6);

      act(() => result.current.handleRemoveClient(0));
      expect(result.current.itemsClients.map((c) => c.name)).toEqual([
        "Cliente 1",
        "Cliente 2",
        "Cliente 3",
        "Cliente 4",
        "Cliente 5",
      ]);
    });
  });

  describe("cobro", () => {
    it("rejects cash below the amount owed without processing the sale", async () => {
      const { result } = renderSplit();
      act(() => result.current.handleOpenPayment(0));
      act(() => result.current.setCashReceived("5000"));
      await act(() => result.current.handleConfirmClientPayment());

      expect(processSale).not.toHaveBeenCalled();
      expect(toast.error).toHaveBeenCalledWith("El monto recibido es insuficiente");
    });

    it("rejects a mixed payment that does not add up", async () => {
      const { result } = renderSplit();
      act(() => result.current.handleOpenPayment(0));
      act(() => result.current.handleSelectMethod("split"));
      act(() => {
        result.current.setMixCash("3000");
        result.current.setMixTransfer("3000");
      });
      await act(() => result.current.handleConfirmClientPayment());

      expect(processSale).not.toHaveBeenCalled();
    });

    it("processes one part as its own sale and marks it paid", async () => {
      const { result } = renderSplit();
      act(() => result.current.handleOpenPayment(0));
      act(() => result.current.setCashReceived("10000"));
      await act(() => result.current.handleConfirmClientPayment());

      expect(processSale).toHaveBeenCalledWith(
        result.current.evenClients[0].items,
        8000,
        8000,
        0,
        null,
        "cash",
        10000,
        undefined,
        undefined,
      );
      expect(result.current.evenClients[0].paid).toBe(true);
      expect(result.current.activePaymentIndex).toBeNull();
      expect(result.current.paidCount).toBe(1);
      expect(result.current.isFullySettled).toBe(false);
    });

    it("does not let the cashier switch mode once a part is paid", async () => {
      const { result } = renderSplit();
      act(() => result.current.handleOpenPayment(0));
      await act(() => result.current.handleConfirmClientPayment());
      act(() => result.current.setSplitMode("items"));

      expect(result.current.splitMode).toBe("even");
    });

    it("keeps the part unpaid when the sale fails", async () => {
      processSale.mockResolvedValue(null);
      const { result } = renderSplit();
      act(() => result.current.handleOpenPayment(0));
      await act(() => result.current.handleConfirmClientPayment());

      expect(result.current.evenClients[0].paid).toBe(false);
    });
  });
});
