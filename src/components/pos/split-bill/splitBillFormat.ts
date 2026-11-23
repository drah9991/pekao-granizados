/** Cantidades del reparto por partes iguales pueden ser fraccionarias (1 producto entre 2 = 0,5). */
export const formatQuantity = (quantity: number) => String(Math.round(quantity * 100) / 100);
