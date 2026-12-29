import { describe, expect, it } from "vitest";
import { scrubTokens } from "../sentry";

describe("scrubTokens", () => {
  it("borra los tokens de las URL del evento sin romper el JSON", () => {
    const event = {
      request: { url: "https://app.test/auth#access_token=aaa.bbb&expires_in=3600&refresh_token=ccc" },
      breadcrumbs: [{ data: { to: "/x?provider_token=ddd" } }],
    };
    expect(scrubTokens(event)).toEqual({
      request: { url: "https://app.test/auth#access_token=[filtrado]&expires_in=3600&refresh_token=[filtrado]" },
      breadcrumbs: [{ data: { to: "/x?provider_token=[filtrado]" } }],
    });
  });
});
