import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { errorMessage } from "@/lib/errorMessage";
import { fetchAllRows } from "@/lib/fetchAllRows";

/** Solo se muestran las ventas del turno de atención, no el histórico. */
const WINDOW_MS = 12 * 60 * 60 * 1000;
/** Respaldo por si el aviso en tiempo real no llega. */
const REFRESH_MS = 10_000;

export interface ComandaOrder {
  id: string;
  createdAt: string;
  orderType: string | null;
  customer: string | null;
  items: { id: string; name: string; qty: number; size: string | null }[];
  deliveredAt: string | null;
}

/** El SQL de la comanda no se ha ejecutado en esta base. */
export const isMissingTable = (error: unknown) =>
  ["42P01", "PGRST205", "PGRST200"].includes((error as { code?: string } | null)?.code ?? "");

export async function fetchComanda(storeId: string): Promise<ComandaOrder[]> {
  const since = new Date(Date.now() - WINDOW_MS).toISOString();
  const [orders, deliveries] = await Promise.all([
    fetchAllRows((from, to) =>
      supabase
        .from("orders")
        .select("id, created_at, order_type, customers(name), order_items(id, name, qty, size)")
        .eq("store_id", storeId)
        .eq("status", "completed")
        .gte("created_at", since)
        .order("created_at", { ascending: true })
        .order("id")
        .range(from, to),
    ),
    fetchAllRows((from, to) =>
      supabase
        .from("order_deliveries")
        .select("order_id, delivered_at")
        .eq("store_id", storeId)
        .gte("delivered_at", since)
        .order("delivered_at")
        .order("order_id")
        .range(from, to),
    ),
  ]);
  if (orders.error) throw orders.error;
  if (deliveries.error) throw deliveries.error;

  const delivered = new Map((deliveries.data ?? []).map((d) => [d.order_id, d.delivered_at]));
  return (orders.data ?? []).map((order) => ({
    id: order.id,
    createdAt: order.created_at ?? since,
    orderType: order.order_type,
    customer: (order.customers as { name: string | null } | null)?.name ?? null,
    items: order.order_items ?? [],
    deliveredAt: delivered.get(order.id) ?? null,
  }));
}

export function useComanda() {
  const { storeId } = useAuth();
  const queryClient = useQueryClient();
  const queryKey = ["comanda", storeId];

  const query = useQuery({
    queryKey,
    queryFn: () => fetchComanda(storeId as string),
    enabled: !!storeId,
    refetchInterval: REFRESH_MS,
    staleTime: 0,
  });

  useEffect(() => {
    if (!storeId) return;
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["comanda", storeId] });
    const filter = `store_id=eq.${storeId}`;
    const channel = supabase
      .channel(`comanda-${storeId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "orders", filter }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "order_deliveries", filter }, refresh)
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [storeId, queryClient]);

  const setDelivered = useMutation({
    mutationFn: async ({ orderId, delivered }: { orderId: string; delivered: boolean }) => {
      const { error } = delivered
        ? await supabase.from("order_deliveries").insert({ order_id: orderId, store_id: storeId as string })
        : await supabase.from("order_deliveries").delete().eq("order_id", orderId);
      // 23505: otra persona ya confirmó esta entrega.
      if (error && error.code !== "23505") throw error;
    },
    onError: (error) => toast.error("No se pudo actualizar la comanda: " + errorMessage(error)),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });

  const orders = query.data ?? [];
  return {
    pending: orders.filter((o) => !o.deliveredAt),
    delivered: orders.filter((o) => o.deliveredAt).reverse(),
    isLoading: query.isLoading,
    error: query.error,
    setDelivered,
  };
}
