import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { OrderCard } from "../OrderCard";
import { urgencyFor, waitLabel } from "../comandaTime";

const order = {
  id: "a1b2c3d4-0000",
  createdAt: "2026-12-28T10:00:00Z",
  orderType: "pickup",
  customer: null,
  items: [{ id: "i1", name: "MORA AZUL", qty: 2, size: "16 oz" }],
  deliveredAt: null,
};
const now = new Date("2026-12-28T10:07:00Z").getTime();

describe("comanda: tarjeta de pedido", () => {
  it("cambia de color según la espera", () => {
    expect([urgencyFor(0), urgencyFor(5), urgencyFor(10)]).toEqual(["green", "yellow", "red"]);
    expect([waitLabel(0), waitLabel(7), waitLabel(75)]).toEqual(["Recién llegado", "7 min", "1 h 15 min"]);
  });

  it("permite marcar productos y confirmar la entrega", () => {
    const onToggle = vi.fn();
    render(<OrderCard order={order} now={now} isBusy={false} onToggle={onToggle} />);
    expect(screen.getByText("7 min")).toBeInTheDocument();

    const item = screen.getByRole("button", { name: "2 × MORA AZUL (16 oz)" });
    fireEvent.click(item);
    expect(item).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("¡Listo! Entregar")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Confirmar entrega A1B2C3D4" }));
    expect(onToggle).toHaveBeenCalledOnce();
  });
});
