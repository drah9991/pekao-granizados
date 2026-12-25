import { describe, it, expect, beforeEach } from "vitest";
import { useNotificationStore } from "@/store/notificationStore";

const store = () => useNotificationStore.getState();
const profileError = { level: "error" as const, title: "Error al cargar perfil", message: "Load failed", context: { component: "AuthContext" } };

describe("notificationStore", () => {
  beforeEach(() => {
    localStorage.clear();
    store().clearAll();
  });

  it("un error repetido ocupa una sola entrada", () => {
    store().addNotification(profileError);
    store().addNotification(profileError);

    expect(store().notifications).toHaveLength(1);
    expect(store().unreadCount).toBe(1);
  });

  it("quita los avisos de un componente y conserva los demás", () => {
    store().addNotification(profileError);
    store().addNotification({ level: "info", title: "Venta", message: "ok" });
    store().clearFromComponent("AuthContext");

    expect(store().notifications.map((n) => n.title)).toEqual(["Venta"]);
    expect(store().unreadCount).toBe(1);
  });

  it("junta los repetidos que ya estaban guardados", async () => {
    const saved = (id: string) => ({ ...profileError, id, timestamp: 1, read: false });
    localStorage.setItem("pekao-notifications", JSON.stringify({ state: { notifications: [saved("a"), saved("b")], unreadCount: 2 }, version: 0 }));
    await useNotificationStore.persist.rehydrate();

    expect(store().notifications).toHaveLength(1);
    expect(store().unreadCount).toBe(1);
  });
});
