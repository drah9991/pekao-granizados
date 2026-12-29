import type { NotificationRow } from "@/integrations/supabase/types-extensions";
import type { AppNotification } from "@/store/notificationStore";

const PATH_BY_TYPE: Record<string, string> = {
  inventory_low: "/inventory",
  order_event: "/sales",
};

const METADATA_LABELS: Record<string, string> = {
  current_stock: "Stock actual",
  min_stock: "Stock mínimo",
  min_qty: "Stock mínimo",
};

export interface NotificationAction {
  label: string;
  path: string;
}

/** Avisos de una mezcla: sin preparación no hay dónde atenderlos. Los demás insumos sí se muestran. */
export function isMixtureNotification(row: Pick<NotificationRow, "metadata">, mixtureIds: Set<string>): boolean {
  const itemId = (row.metadata as Record<string, unknown> | null)?.item_id;
  return typeof itemId === "string" && mixtureIds.has(itemId);
}

/** Acciones de un aviso de stock: la primera es la de tocar el aviso. */
function stockActions(row: NotificationRow, metadata: Record<string, unknown>): NotificationAction[] {
  if (row.type !== "inventory_low") return [];
  const name = row.title.slice(row.title.indexOf(": ") + 2);
  const view = `/inventory?q=${encodeURIComponent(name)}`;
  const actions = [{ label: "Ver stock", path: view }];
  if (metadata.product_id) {
    actions.push({ label: "Reponer", path: `${view}&restock=${String(metadata.product_id)}` });
  }
  return actions;
}

/** Adapta un aviso de la base al formato de la campana, con su detalle y destino. */
export function fromDatabaseNotification(row: NotificationRow): AppNotification {
  const metadata = (row.metadata ?? {}) as Record<string, unknown>;
  const details = Object.entries(METADATA_LABELS)
    .filter(([key]) => metadata[key] !== undefined && metadata[key] !== null)
    .map(([key, label]) => `${label}: ${String(metadata[key])}`)
    .join("\n");
  const actions = stockActions(row, metadata);

  return {
    id: row.id,
    level: row.priority === "high" || row.priority === "urgent" ? "warning" : "info",
    title: row.title,
    message: row.message,
    timestamp: new Date(row.created_at).getTime(),
    read: row.is_read,
    details: details || undefined,
    context: { path: actions[0]?.path ?? PATH_BY_TYPE[row.type], actions },
  };
}
