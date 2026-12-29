// Colombia no tiene horario de verano: UTC-05:00 fijo. Nada aquí depende de la zona del proceso.
const TIME_ZONE = "America/Bogota";
const DAY_MS = 24 * 60 * 60 * 1000;

/** Límites [start, end) de un día calendario de Bogotá. Sin fecha: ayer. */
export function getDayRange(date?: string, now = new Date()) {
  const day =
    date ??
    new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date(now.getTime() - DAY_MS));

  const start = new Date(`${day}T00:00:00-05:00`);
  // El round-trip rechaza fechas inexistentes (2026-02-30) y otros formatos.
  if (Number.isNaN(start.getTime()) || new Date(start.getTime() - 5 * 3600_000).toISOString().slice(0, 10) !== day) {
    throw new Error(`Fecha inválida: "${day}". Usa YYYY-MM-DD.`);
  }

  return {
    start: start.toISOString(),
    end: new Date(start.getTime() + DAY_MS).toISOString(),
    label: start.toLocaleDateString("es-CO", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: TIME_ZONE,
    }),
  };
}
