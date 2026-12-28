import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { playSound } from "@/lib/sounds";

/** Reloj de la pantalla: refresca los tiempos de espera. */
export function useNow(intervalMs = 15_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}

/** Avisa cuando llega un pedido que no estaba en pantalla. */
export function useNewOrderAlert(pendingIds: string[], isReady: boolean) {
  const seen = useRef<Set<string> | null>(null);
  const key = pendingIds.join(",");

  useEffect(() => {
    if (!isReady) return;
    const ids = key ? key.split(",") : [];
    // La primera carga no es "pedido nuevo".
    if (seen.current) {
      const fresh = ids.filter((id) => !seen.current?.has(id));
      if (fresh.length) {
        toast.info(fresh.length === 1 ? "Nuevo pedido" : `${fresh.length} pedidos nuevos`);
        playSound("order");
      }
    }
    seen.current = new Set([...(seen.current ?? []), ...ids]);
  }, [key, isReady]);
}
