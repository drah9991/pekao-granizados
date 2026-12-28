import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { playSound } from "@/lib/sounds";

/** Avisos de eventos que importan en cualquier pantalla: conexión y pedidos nuevos. */
export function EventAlerts() {
  const { storeId, user } = useAuth();
  const userId = user?.id;
  const navigate = useNavigate();
  // La pantalla de comandas ya avisa por su cuenta.
  const onComanda = useLocation().pathname === "/comanda";

  useEffect(() => {
    const offline = () => {
      playSound("warning");
      toast.warning("Sin conexión: las ventas se guardan y se suben al volver.");
    };
    const online = () => {
      playSound("success");
      toast.success("Conexión recuperada");
    };
    window.addEventListener("offline", offline);
    window.addEventListener("online", online);
    return () => {
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", online);
    };
  }, []);

  useEffect(() => {
    if (!storeId || onComanda) return;
    const channel = supabase
      .channel(`new-orders-${storeId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "orders", filter: `store_id=eq.${storeId}` },
        (payload) => {
          const order = payload.new as { id: string; status: string; created_by: string | null };
          // Quien hizo la venta ya oye la confirmación del POS.
          if (order.status !== "completed" || order.created_by === userId) return;
          playSound("order");
          toast.info(`Nuevo pedido #${order.id.slice(0, 8).toUpperCase()}`, {
            duration: 8000,
            action: { label: "Ver comanda", onClick: () => navigate("/comanda") },
          });
        },
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "order_deliveries", filter: `store_id=eq.${storeId}` },
        (payload) => {
          const delivery = payload.new as { order_id: string; delivered_by: string };
          if (delivery.delivered_by === userId) return;
          playSound("delivery");
          toast.success(`Pedido #${delivery.order_id.slice(0, 8).toUpperCase()} entregado`);
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [storeId, userId, onComanda, navigate]);

  return null;
}
