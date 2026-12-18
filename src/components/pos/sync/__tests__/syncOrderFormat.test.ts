import { describe, expect, it } from "vitest";
import { orderLabel, orderTotal, paymentMethodLabel, summarizeItems, formatSyncDate } from "../syncOrderFormat";

describe("syncOrderFormat", () => {
  it("abrevia el id de la venta", () => {
    expect(orderLabel("abcdef12-0000")).toBe("#ABCDEF12");
  });

  it("lee el total aunque venga como texto o falte", () => {
    expect(orderTotal({ total: "8500" })).toBe(8500);
    expect(orderTotal({})).toBe(0);
  });

  it("traduce el método de pago y usa efectivo por defecto", () => {
    expect(paymentMethodLabel({ payment: { method: "split" } })).toBe("Dividido");
    expect(paymentMethodLabel({ payment: { method: "card" } })).toBe("Tarjeta");
    expect(paymentMethodLabel({})).toBe("Efectivo");
    expect(paymentMethodLabel({ payment: { method: "nequi" } })).toBe("nequi");
  });

  it("resume los productos en una línea", () => {
    expect(summarizeItems({ items: [{ quantity: 2, name: "Fresa" }, { quantity: 1, name: "Mango" }] })).toBe(
      "2× Fresa, 1× Mango",
    );
    expect(summarizeItems({})).toBe("Sin productos");
  });

  it("devuelve el texto original si la fecha no es válida", () => {
    expect(formatSyncDate("no-es-fecha")).toBe("no-es-fecha");
  });
});
