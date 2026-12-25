import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const createCustomer = vi.fn();
vi.mock("../customerApi", () => ({ createCustomer: (...args: unknown[]) => createCustomer(...args) }));
vi.mock("@/context/AuthContext", () => ({ useAuth: () => ({ storeId: "store-1" }) }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

import { CreateCustomerDialog } from "../CreateCustomerDialog";

const fillAndSave = () => {
  fireEvent.change(screen.getByLabelText(/Nombre Completo/), { target: { value: "Ana" } });
  fireEvent.click(screen.getByRole("button", { name: "Guardar y Seleccionar" }));
};
const consent = () => screen.getByRole("checkbox", { name: /autoriza el tratamiento/ });

describe("CreateCustomerDialog: habeas data", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createCustomer.mockResolvedValue({ id: "c1" });
  });

  it("no guarda sin autorización", () => {
    render(<CreateCustomerDialog isOpen onOpenChange={vi.fn()} onCreated={vi.fn()} />);
    fillAndSave();

    expect(createCustomer).not.toHaveBeenCalled();
    expect(screen.getByText("La autorización es obligatoria")).toBeInTheDocument();
  });

  it("guarda la autorización marcada", async () => {
    const onCreated = vi.fn();
    render(<CreateCustomerDialog isOpen onOpenChange={vi.fn()} onCreated={onCreated} />);
    fireEvent.click(consent());
    fillAndSave();

    await waitFor(() => expect(onCreated).toHaveBeenCalled());
    expect(createCustomer).toHaveBeenCalledWith(expect.objectContaining({ consentHabeasData: true }), "store-1");
  });

  it("desmarca la autorización al cancelar", () => {
    render(<CreateCustomerDialog isOpen onOpenChange={vi.fn()} onCreated={vi.fn()} />);
    fireEvent.click(consent());
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(consent()).not.toBeChecked();
  });
});
