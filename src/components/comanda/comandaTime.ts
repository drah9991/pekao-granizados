/** Minutos a partir de los cuales un pedido pasa a amarillo y a rojo. */
const WARNING_MIN = 5;
const LATE_MIN = 10;

export type Urgency = "green" | "yellow" | "red";

export const minutesSince = (iso: string, now: number) => Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60_000));

export const urgencyFor = (minutes: number): Urgency =>
  minutes >= LATE_MIN ? "red" : minutes >= WARNING_MIN ? "yellow" : "green";

export const waitLabel = (minutes: number) =>
  minutes < 1 ? "Recién llegado" : minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;

export const clockTime = (iso: string) => new Date(iso).toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
