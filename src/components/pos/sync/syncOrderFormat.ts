/** Formato de las ventas guardadas offline que muestra `SyncDrawer`. El payload viene de IndexedDB sin tipar. */

type Payload = Record<string, unknown>;

const PAYMENT_LABELS: Record<string, string> = {
  cash: "Efectivo",
  efectivo: "Efectivo",
  card: "Tarjeta",
  transfer: "Transferencia",
  qr: "QR",
  split: "Dividido",
};

export function orderLabel(id: string): string {
  return `#${id.slice(0, 8).toUpperCase()}`;
}

export function orderTotal(payload: Payload): number {
  return Number(payload.total) || 0;
}

export function paymentMethodLabel(payload: Payload): string {
  const payment = payload.payment as { method?: unknown } | undefined;
  const method = typeof payment?.method === "string" ? payment.method : "cash";
  return PAYMENT_LABELS[method] ?? method;
}

/** "2× Fresa, 1× Mango". */
export function summarizeItems(payload: Payload): string {
  const items = Array.isArray(payload.items) ? (payload.items as Array<Record<string, unknown>>) : [];
  if (items.length === 0) return "Sin productos";
  return items.map((item) => `${Number(item.quantity) || 0}× ${String(item.name ?? "Producto")}`).join(", ");
}

export function formatSyncDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleString("es-CO", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
