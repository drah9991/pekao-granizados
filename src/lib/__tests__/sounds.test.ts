import { describe, it, expect, beforeEach } from "vitest";
import { CUSTOM, MAX_FILE_BYTES, getSoundChoice, saveCustomSound, setSoundChoice } from "@/lib/sounds";

const audio = (bytes: number, type = "audio/mpeg") => new File([new Uint8Array(bytes)], "x.mp3", { type });

describe("sonidos personalizados", () => {
  beforeEach(() => localStorage.clear());

  it("pedido y entrega suenan distinto por defecto y se pueden cambiar", () => {
    expect([getSoundChoice("order"), getSoundChoice("delivery")]).toEqual(["campana", "alegre"]);
    setSoundChoice("delivery", "suave");
    expect([getSoundChoice("order"), getSoundChoice("delivery")]).toEqual(["campana", "suave"]);
  });

  it("guarda un audio propio", async () => {
    await saveCustomSound("order", audio(100));
    expect(getSoundChoice("order")).toBe(CUSTOM);
  });

  it("rechaza archivos pesados o que no son audio", async () => {
    await expect(saveCustomSound("order", audio(MAX_FILE_BYTES + 1))).rejects.toThrow("500 KB");
    await expect(saveCustomSound("order", audio(10, "image/png"))).rejects.toThrow("audio");
    expect(getSoundChoice("order")).toBe("campana");
  });
});
