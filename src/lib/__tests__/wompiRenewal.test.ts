import { describe, expect, it } from "vitest";
import { buildWompiRenewalUrl } from "../wompiRenewal";

describe("buildWompiRenewalUrl", () => {
  it("arma el link de Wompi con la sede como referencia", () => {
    expect(buildWompiRenewalUrl(" abc123 ", "store-1")).toBe(
      "https://checkout.wompi.co/l/abc123?referencia=store-1",
    );
  });

  it("no da link sin código configurado o sin sede", () => {
    expect(buildWompiRenewalUrl(undefined, "store-1")).toBeNull();
    expect(buildWompiRenewalUrl("  ", "store-1")).toBeNull();
    expect(buildWompiRenewalUrl("abc123", null)).toBeNull();
  });
});
