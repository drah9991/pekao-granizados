import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { NotificationCenter } from "@/components/NotificationCenter";
import { useNotificationStore } from "@/store/notificationStore";
import { isMixtureNotification } from "@/lib/notificationItems";

const markAsRead = vi.fn();
let userRole = "admin";

vi.mock("@/context/AuthContext", () => ({ useAuth: () => ({ userRole }) }));

vi.mock("@/hooks/useNotifications", () => ({
  useNotifications: () => ({
    notifications: [
      {
        id: "db-1",
        store_id: "s1",
        title: "Inventario Bajo: Mezcla Mora",
        message: "Quedan 2 litros.",
        type: "inventory_low",
        priority: "high",
        is_read: false,
        metadata: { product_id: "p1", current_stock: 2, min_stock: 5 },
        created_at: new Date().toISOString(),
      },
    ],
    unreadCount: 1,
    markAsRead,
    markAllAsRead: vi.fn(),
  }),
}));

function open() {
  render(
    <MemoryRouter initialEntries={["/pos"]}>
      <Routes>
        <Route path="/pos" element={<NotificationCenter />} />
        <Route path="/inventory" element={<p>pantalla inventario</p>} />
        <Route path="/sales" element={<p>pantalla ventas</p>} />
      </Routes>
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole("button", { name: /notificaciones/i }));
}

describe("isMixtureNotification", () => {
  it("oculta las mezclas y conserva los demás insumos", () => {
    const mixtures = new Set(["mezcla-1"]);
    expect(isMixtureNotification({ metadata: { item_id: "mezcla-1" } }, mixtures)).toBe(true);
    expect(isMixtureNotification({ metadata: { item_id: "vasos" } }, mixtures)).toBe(false);
    expect(isMixtureNotification({ metadata: { product_id: "p1" } }, mixtures)).toBe(false);
    expect(isMixtureNotification({ metadata: null }, mixtures)).toBe(false);
  });
});

describe("NotificationCenter", () => {
  beforeEach(() => {
    markAsRead.mockClear();
    userRole = "admin";
    useNotificationStore.setState({ notifications: [], unreadCount: 0 });
  });

  it("muestra el detalle de un aviso de la base y lleva a su pantalla", () => {
    open();
    expect(screen.getByText(/Stock actual: 2/)).toBeInTheDocument();
    fireEvent.click(screen.getByText("Inventario Bajo: Mezcla Mora"));
    expect(markAsRead).toHaveBeenCalledWith("db-1");
    expect(screen.getByText("pantalla inventario")).toBeInTheDocument();
  });

  it("abre el panel fuera del encabezado y ofrece el acceso directo", () => {
    const { container } = render(
      <MemoryRouter>
        <NotificationCenter />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: /notificaciones/i }));
    const shortcut = screen.getByRole("button", { name: "Reponer" });
    expect(container).not.toContainElement(shortcut);
  });

  it("no ofrece acciones de inventario a un cajero", () => {
    userRole = "cashier";
    open();
    expect(screen.queryByRole("button", { name: "Reponer" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("Inventario Bajo: Mezcla Mora"));
    expect(markAsRead).toHaveBeenCalledWith("db-1");
    expect(screen.queryByText("pantalla inventario")).not.toBeInTheDocument();
  });

  it("eliminar solo quita los avisos de este equipo y conserva los de la sede", () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    useNotificationStore.getState().addNotification({ level: "error", title: "Falló el cobro", message: "x" });
    open();
    fireEvent.click(screen.getByRole("button", { name: "Eliminar avisos de este equipo" }));

    expect(useNotificationStore.getState().notifications).toEqual([]);
    expect(screen.getByText("Inventario Bajo: Mezcla Mora")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Eliminar avisos de este equipo" })).not.toBeInTheDocument();
  });

  it("un aviso local lleva a la pantalla donde ocurrió", () => {
    window.history.pushState({}, "", "/sales");
    useNotificationStore.getState().addNotification({ level: "error", title: "Falló el cobro", message: "x" });
    open();
    fireEvent.click(screen.getByText("Falló el cobro"));
    expect(screen.getByText("pantalla ventas")).toBeInTheDocument();
    window.history.pushState({}, "", "/");
  });
});
