import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CartItem } from "@/lib/pos-types";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn() } }));

import { toast } from "sonner";
import SplitBillDialog from "../SplitBillDialog";

const FRESA = { id: "c1", name: "Fresa", productId: "p1", price: 6000, quantity: 2 } as CartItem;
const MORA = { id: "c2", name: "Mora", productId: "p2", price: 4000, quantity: 1 } as CartItem;

const normalize = (text: string | null) => (text ?? "").replace(/\s/g, " ");

let orderCount = 0;
const processSale = vi.fn();

function renderDialog() {
  const onClose = vi.fn();
  const resetCart = vi.fn();
  render(
    <SplitBillDialog
      isOpen
      onClose={onClose}
      cart={[FRESA, MORA]}
      subtotal={16000}
      discountAmount={0}
      total={16000}
      selectedCustomer={null}
      processSale={processSale}
      resetCart={resetCart}
    />,
  );
  return { onClose, resetCart };
}

async function payCurrentInCash(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: /confirmar pago/i }));
}

describe("SplitBillDialog", { timeout: 20_000 }, () => {
  beforeEach(() => {
    orderCount = 0;
    processSale.mockReset();
    processSale.mockImplementation(async () => {
      orderCount += 1;
      return { id: `order-${orderCount}-abcdef`, created_at: "2026-11-22T10:00:00Z" };
    });
    vi.mocked(toast.warning).mockReset();
  });

  it("shows the order total and two equal parts by default", () => {
    renderDialog();

    expect(screen.getByRole("heading", { name: /dividir cuenta/i })).toBeInTheDocument();
    expect(normalize(screen.getByText(/total de la orden/i).textContent)).toMatch(/\$ 16\.000/);
    expect(screen.getByRole("radio", { name: /partes iguales/i })).toBeChecked();
    expect(screen.getAllByRole("button", { name: /^cobrar a cliente/i })).toHaveLength(2);
  });

  it("changes the number of parts", async () => {
    const user = userEvent.setup();
    renderDialog();

    await user.click(screen.getByRole("button", { name: /más partes/i }));

    expect(screen.getAllByRole("button", { name: /^cobrar a cliente/i })).toHaveLength(3);
  });

  it("charges each part in cash and finishes the checkout", async () => {
    const user = userEvent.setup();
    const { onClose, resetCart } = renderDialog();

    await user.click(screen.getByRole("button", { name: /cobrar a cliente 1/i }));
    expect(screen.getByLabelText(/monto recibido/i, { selector: "input" })).toHaveValue("8000");
    await payCurrentInCash(user);

    expect(processSale).toHaveBeenCalledWith(expect.any(Array), 8000, 8000, 0, null, "cash", 8000, undefined, undefined);
    expect(screen.getByText(/1 de 2 cobrados/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /cobrar a cliente 2/i }));
    await payCurrentInCash(user);

    expect(await screen.findByRole("heading", { name: /cuenta totalmente pagada/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /nueva venta/i }));
    expect(resetCart).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it("blocks closing while a partial payment is pending", async () => {
    const user = userEvent.setup();
    const { onClose } = renderDialog();

    await user.click(screen.getByRole("button", { name: /cobrar a cliente 1/i }));
    await payCurrentInCash(user);

    expect(screen.getByRole("button", { name: /cancelar \/ cerrar/i })).toHaveAttribute("aria-disabled", "true");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("asks for a mixed payment that adds up to the amount", async () => {
    const user = userEvent.setup();
    renderDialog();

    await user.click(screen.getByRole("button", { name: /cobrar a cliente 1/i }));
    await user.click(screen.getByRole("radio", { name: /mixto/i }));
    await user.type(screen.getByLabelText(/^efectivo$/i, { selector: "input" }), "3000");

    expect(screen.getByLabelText(/^transferencia$/i, { selector: "input" })).toHaveValue("5000");
    await payCurrentInCash(user);
    expect(processSale).toHaveBeenCalledWith(expect.any(Array), 8000, 8000, 0, null, "split", 8000, undefined, {
      cash: 3000,
      transfer: 5000,
    });
  });

  it("only charges by items once every unit is assigned", async () => {
    const user = userEvent.setup();
    renderDialog();

    await user.click(screen.getByRole("radio", { name: /por artículos/i }));
    expect(screen.getByText(/asignación pendiente/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /asignar fresa a cliente 1/i }));
    await user.click(screen.getByRole("button", { name: /asignar fresa a cliente 1/i }));
    await user.click(screen.getByRole("button", { name: /asignar mora a cliente 2/i }));

    expect(screen.queryByText(/asignación pendiente/i)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /cobrar a cliente 1/i }));
    await payCurrentInCash(user);
    expect(processSale).toHaveBeenCalledWith(
      [expect.objectContaining({ id: "c1", quantity: 2 })],
      12000,
      12000,
      0,
      null,
      "cash",
      12000,
      undefined,
      undefined,
    );
  });

  // Antes, "Ver" usaba la posición entre los pagados y buscaba en la lista completa: con un cliente
  // sin productos delante, abría el comprobante de otro cliente o ninguno.
  it("opens the receipt of the client whose row was clicked", async () => {
    const user = userEvent.setup();
    renderDialog();

    await user.click(screen.getByRole("radio", { name: /por artículos/i }));
    await user.click(screen.getByRole("button", { name: /asignar fresa a cliente 2/i }));
    await user.click(screen.getByRole("button", { name: /asignar fresa a cliente 2/i }));
    await user.click(screen.getByRole("button", { name: /asignar mora a cliente 2/i }));
    await user.click(screen.getByRole("button", { name: /cobrar a cliente 2/i }));
    await payCurrentInCash(user);

    await screen.findByRole("heading", { name: /cuenta totalmente pagada/i });
    await user.click(screen.getByRole("button", { name: /ver comprobante de cliente 2/i }));

    const receipt = screen.getByRole("dialog", { name: /comprobante de pago/i });
    expect(within(receipt).getByText(/cliente 2/i)).toBeInTheDocument();
    expect(normalize(within(receipt).getByText(/total pagado/i).parentElement?.textContent ?? "")).toMatch(/\$ 16\.000/);
  });
});
