import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";

import { isValidWompiSignature } from "./wompiSignature";

const SECRET = "test_events_secret";

const signedEvent = (status = "APPROVED") => {
  const timestamp = 1700000000;
  return {
    data: { transaction: { id: "tx-1", status, amount_in_cents: 5000 } },
    timestamp,
    signature: {
      properties: ["transaction.id", "transaction.status", "transaction.amount_in_cents"],
      checksum: createHash("sha256").update(`tx-1${status}5000${timestamp}${SECRET}`).digest("hex"),
    },
  };
};

describe("isValidWompiSignature", () => {
  it("accepts a correctly signed event", async () => {
    expect(await isValidWompiSignature(signedEvent(), SECRET)).toBe(true);
  });

  it("rejects a tampered status", async () => {
    const event = signedEvent("DECLINED");
    event.data.transaction.status = "APPROVED";
    expect(await isValidWompiSignature(event, SECRET)).toBe(false);
  });

  it("fails closed without a secret or without a signature", async () => {
    expect(await isValidWompiSignature(signedEvent(), "")).toBe(false);
    expect(await isValidWompiSignature({ data: {}, timestamp: 1 }, SECRET)).toBe(false);
    expect(await isValidWompiSignature(null, SECRET)).toBe(false);
  });

  it("rejects a signature that does not cover the status", async () => {
    const event = signedEvent();
    event.signature.properties = ["transaction.id"];
    event.signature.checksum = createHash("sha256").update(`tx-1${event.timestamp}${SECRET}`).digest("hex");
    expect(await isValidWompiSignature(event, SECRET)).toBe(false);
  });
});
