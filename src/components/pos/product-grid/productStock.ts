import type { Product } from "@/lib/pos-types";

export type StockLevel = "out" | "low" | "medium" | "high";

// Umbrales sin cambios respecto a la versión anterior del POS.
const UNITS_LOW = 10;
const UNITS_MEDIUM = 20;

const inRange = (amount: number | undefined, from: number, to: number) =>
  amount !== undefined && amount >= from && amount < to;

/**
 * Nivel de stock de un producto del POS (misma regla que la versión anterior del POS).
 * - Productos de mezcla: siempre disponibles.
 * - El resto: unidades y mezcla cuentan a la vez; gana el nivel más bajo (agotado > bajo > medio).
 */
export function getStockLevel(product: Product, tracksMixture: boolean): StockLevel {
  const mixture = product.mixtureStock;
  if (tracksMixture) return "high";
  const units = product.stock || 0;
  const hasMixture = mixture !== undefined && mixture > 0;
  if (units <= 0 && !hasMixture) return "out";
  if ((units > 0 && units < UNITS_LOW) || (hasMixture && inRange(mixture, 0, UNITS_LOW))) return "low";
  if (inRange(units, UNITS_LOW, UNITS_MEDIUM) || inRange(mixture, UNITS_LOW, UNITS_MEDIUM)) return "medium";
  return "high";
}

/** Texto del indicador de stock; los productos de mezcla no muestran ninguno. */
export function stockLabel(product: Product, tracksMixture: boolean): string | null {
  if (tracksMixture) return null;
  return String(product.stock || product.mixtureStock || 0);
}
