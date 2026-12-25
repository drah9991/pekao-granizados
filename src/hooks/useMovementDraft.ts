import { useCallback, useEffect, useRef, useState } from "react";
import type { AddedItem } from "@/hooks/useInventory";

export interface MovementDraft {
  fecha: string;
  tipo: string;
  facturaNo: string;
  nota: string;
  proveedor: string;
  selectedProductForItem: string;
  itemQty: string;
  itemTotal: string;
  addedItems: AddedItem[];
  totalPagado: string;
  saleDeCaja: boolean;
  /** Total de los ítems ya guardados de un movimiento que falló a la mitad. */
  registeredTotal: number;
}

/** Solo fecha y tipo (vienen por defecto) no cuentan como algo escrito. */
const hasContent = (d: MovementDraft) =>
  d.addedItems.length > 0 || d.saleDeCaja || d.registeredTotal > 0 || [d.selectedProductForItem, d.facturaNo, d.nota, d.proveedor, d.itemQty, d.itemTotal, d.totalPagado].some(Boolean);

const read = (key: string): (MovementDraft & { savedAt: string }) | null => {
  try {
    const stored = JSON.parse(localStorage.getItem(key) ?? "null");
    return Array.isArray(stored?.addedItems) ? stored : null;
  } catch {
    return null;
  }
};

/**
 * Guarda en este equipo el último movimiento sin registrar de cada usuario y sede,
 * y lo recupera al volver a entrar.
 */
export function useMovementDraft(
  userId: string | undefined,
  storeId: string | null,
  draft: MovementDraft,
  apply: (draft: MovementDraft | null) => void,
) {
  const key = userId && storeId ? `pekao:movement-draft:${userId}:${storeId}` : null;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const applyRef = useRef(apply);
  applyRef.current = apply;
  const previousKey = useRef<string | null>(null);

  useEffect(() => {
    if (!key) return;
    const stored = read(key);
    // Al cambiar de usuario o sede se limpia lo del anterior aunque no haya borrador.
    if (stored || previousKey.current) applyRef.current(stored);
    previousKey.current = key;
    setSavedAt(stored?.savedAt ?? null);
    setLoadedKey(key);
  }, [key]);

  const serialized = JSON.stringify(draft);

  useEffect(() => {
    // Hasta cargar el borrador de esta clave no se escribe: se pisaría con el formulario vacío.
    if (!key || loadedKey !== key) return;
    const current: MovementDraft = JSON.parse(serialized);
    try {
      if (!hasContent(current)) {
        localStorage.removeItem(key);
        setSavedAt(null);
        return;
      }
      const stored = read(key);
      if (stored) {
        const { savedAt: previousDate, ...previous } = stored;
        if (JSON.stringify(previous) === serialized) return setSavedAt(previousDate);
      }
      const now = new Date().toISOString();
      localStorage.setItem(key, JSON.stringify({ ...current, savedAt: now }));
      setSavedAt(now);
    } catch (error) {
      console.warn("No se pudo guardar el borrador del movimiento:", error);
    }
  }, [key, loadedKey, serialized]);

  const discard = useCallback(() => applyRef.current(null), []);

  return { savedAt, discard };
}
