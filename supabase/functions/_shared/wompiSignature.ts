/**
 * Firma de eventos de Wompi: SHA-256 de los valores listados en `signature.properties`
 * (rutas dentro de `data`), seguidos de `timestamp` y del secreto de eventos.
 *
 * Módulo sin imports de Deno: lo usa wompi-webhook y lo prueba vitest.
 */

// Sin estos dos en la firma, el estado o la transacción se podrían cambiar sin invalidarla.
const REQUIRED_PROPERTIES = ["transaction.id", "transaction.status"];

interface WompiEvent {
  data?: unknown;
  timestamp?: unknown;
  signature?: { properties?: unknown; checksum?: unknown };
}

const readPath = (source: unknown, path: string): unknown =>
  path.split(".").reduce<unknown>(
    (value, key) => (value as Record<string, unknown> | null | undefined)?.[key],
    source,
  );

const timingSafeEqual = (a: string, b: string): boolean => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

/** Falla cerrado: sin secreto o con el evento incompleto devuelve false. */
export async function isValidWompiSignature(event: unknown, secret: string): Promise<boolean> {
  const { data, timestamp, signature } = (event ?? {}) as WompiEvent;
  const properties = signature?.properties;
  const checksum = signature?.checksum;
  if (!secret || typeof checksum !== "string" || !Array.isArray(properties)) return false;
  if (typeof timestamp !== "number" && typeof timestamp !== "string") return false;
  if (!REQUIRED_PROPERTIES.every((required) => properties.includes(required))) return false;

  const values = properties.map((path) => readPath(data, String(path)));
  if (values.some((value) => value === undefined || value === null)) return false;

  const bytes = new TextEncoder().encode(`${values.join("")}${timestamp}${secret}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const expected = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  return timingSafeEqual(expected, checksum.toLowerCase());
}
