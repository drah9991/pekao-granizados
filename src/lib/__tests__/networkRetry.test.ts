import { describe, it, expect, vi } from "vitest";
import { isNetworkError, withNetworkRetry } from "@/lib/networkRetry";

const offline = { data: null, error: { message: "TypeError: Load failed" } };
const ok = { data: 1, error: null };

describe("withNetworkRetry", () => {
  it("reintenta un fallo de red hasta que responde", async () => {
    const read = vi.fn().mockResolvedValueOnce(offline).mockResolvedValue(ok);

    await expect(withNetworkRetry(read, [0, 0])).resolves.toBe(ok);
    expect(read).toHaveBeenCalledTimes(2);
  });

  it("se rinde tras los reintentos y devuelve el error", async () => {
    const read = vi.fn().mockResolvedValue(offline);

    await expect(withNetworkRetry(read, [0, 0])).resolves.toBe(offline);
    expect(read).toHaveBeenCalledTimes(3);
  });

  it("no reintenta un rechazo de la base", async () => {
    const read = vi.fn().mockResolvedValue({ data: null, error: { message: "permission denied" } });
    await withNetworkRetry(read, [0, 0]);

    expect(read).toHaveBeenCalledTimes(1);
  });

  it("reconoce los mensajes de Safari, Chrome y Firefox", () => {
    for (const message of ["TypeError: Load failed", "TypeError: Failed to fetch", "NetworkError when attempting to fetch resource."]) {
      expect(isNetworkError({ message })).toBe(true);
    }
    expect(isNetworkError(null)).toBe(false);
  });
});
