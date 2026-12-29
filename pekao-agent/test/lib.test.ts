import { describe, expect, test } from "bun:test";
import { getDayRange } from "../agent/lib/bogota";
import { fetchAll } from "../agent/lib/paginate";
import { postWebhook } from "../agent/lib/webhook";

describe("getDayRange", () => {
  // 8:00 AM en Bogotá = 13:00 UTC, hora del reporte diario.
  test("ayer usa límites de Bogotá sin importar la zona del proceso", () => {
    const original = process.env.TZ;
    for (const zone of ["UTC", "Asia/Tokyo", "America/Los_Angeles"]) {
      process.env.TZ = zone;
      const { start, end } = getDayRange(undefined, new Date("2026-12-25T13:00:00Z"));
      expect([start, end]).toEqual(["2026-12-24T05:00:00.000Z", "2026-12-25T05:00:00.000Z"]);
    }
    process.env.TZ = original;
  });

  test("de noche en Bogotá (ya es mañana en UTC) sigue siendo el mismo ayer", () => {
    expect(getDayRange(undefined, new Date("2026-12-26T03:00:00Z")).start).toBe("2026-12-24T05:00:00.000Z");
  });

  test("fecha explícita: etiqueta del mismo día y rechazo de fechas inválidas", () => {
    expect(getDayRange("2026-12-24").label).toContain("24");
    expect(() => getDayRange("2026-02-30")).toThrow("Fecha inválida");
    expect(() => getDayRange("ayer")).toThrow("Fecha inválida");
  });
});

describe("fetchAll", () => {
  test("recorre todas las páginas aunque el servidor recorte antes de lo pedido", async () => {
    const all = Array.from({ length: 1200 }, (_, i) => i);
    const rows = await fetchAll(async (from) => ({ data: all.slice(from, from + 500), error: null }));
    expect(rows).toEqual(all);
  });

  test("propaga el error", async () => {
    await expect(fetchAll(async () => ({ data: null, error: { message: "boom" } }))).rejects.toThrow("boom");
  });
});

describe("postWebhook", () => {
  const url = "https://hook.example.com/secreto";

  test("no filtra la URL en errores", async () => {
    const offline = (async () => {
      throw new TypeError(`fetch failed ${url}`);
    }) as unknown as typeof fetch;
    const rejected = (async () => new Response(url, { status: 500 })) as unknown as typeof fetch;
    for (const request of [offline, rejected]) {
      const error = await postWebhook(url, {}, request).catch((e: Error) => e);
      expect((error as Error).message).not.toContain("secreto");
    }
  });

  test("exige https", async () => {
    await expect(postWebhook("http://x", {})).rejects.toThrow("https");
  });
});
