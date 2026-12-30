import { describe, expect, it } from "vitest";
import { scrubTokens } from "../sentry";

describe("scrubTokens", () => {
  it("borra los tokens de las URL del evento sin alterar lo demás", () => {
    const event = {
      request: { url: "https://app.test/auth#access_token=aaa.bbb&expires_in=3600&refresh_token=ccc" },
      breadcrumbs: [{ data: { to: "/x?provider_token=ddd" } }],
    };
    expect(scrubTokens(event)).toEqual({
      request: { url: "https://app.test/auth#access_token=[filtrado]&expires_in=3600&refresh_token=[filtrado]" },
      breadcrumbs: [{ data: { to: "/x?provider_token=[filtrado]" } }],
    });
  });

  it("no revienta con los objetos circulares internos del SDK", () => {
    class Replay {
      client: unknown;
    }
    const replay = new Replay();
    replay.client = { replay };
    const data: Record<string, unknown> = { url: "/x?access_token=aaa" };
    data.self = data;

    const result = scrubTokens({ sdkProcessingMetadata: { replay }, data });

    expect(result.sdkProcessingMetadata.replay).toBe(replay);
    expect(result.data.url).toBe("/x?access_token=[filtrado]");
    expect(result.data.self).toBe(result.data);
  });
});
