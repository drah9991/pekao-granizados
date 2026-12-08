import { describe, expect, it, vi } from "vitest";
import { resolvePostLogin, type PostLoginClient } from "../postLogin";

const CENTRO = { id: "s1", name: "Centro", address: null };
const NORTE = { id: "s2", name: "Norte", address: null };

interface Fixture {
  stores?: { id: string; name: string; address: string | null }[];
  profile?: Record<string, unknown> | null;
  role?: string | null;
}

function fakeClient({ stores = [], profile = null, role = null }: Fixture) {
  const update = vi.fn(() => ({ eq: vi.fn(() => Promise.resolve({ error: null })) }));
  const client = {
    from: (table: string) => {
      if (table === "stores") {
        return { select: () => ({ order: () => Promise.resolve({ data: stores, error: null }) }) };
      }
      if (table === "profiles") {
        return {
          select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: profile, error: null }) }) }),
          update,
        };
      }
      return {
        select: () => ({
          eq: () => ({ maybeSingle: () => Promise.resolve({ data: role ? { role } : null, error: null }) }),
        }),
      };
    },
  } as unknown as PostLoginClient;
  return { client, update };
}

describe("resolvePostLogin", () => {
  it("asks an admin with several stores to choose one", async () => {
    const { client } = fakeClient({ stores: [CENTRO, NORTE], profile: { store_id: "s1" }, role: "admin" });

    await expect(resolvePostLogin(client, "u1")).resolves.toEqual({ kind: "choose-store", stores: [CENTRO, NORTE] });
  });

  it("sends a cashier to the dashboard of their own store", async () => {
    const { client, update } = fakeClient({ stores: [CENTRO, NORTE], profile: { store_id: "s2" }, role: "cashier" });

    await expect(resolvePostLogin(client, "u1")).resolves.toEqual({ kind: "navigate", path: "/dashboard" });
    expect(update).not.toHaveBeenCalled();
  });

  it("links the profile to the only store available when it points elsewhere", async () => {
    const { client, update } = fakeClient({ stores: [CENTRO], profile: { store_id: null }, role: "admin" });

    await resolvePostLogin(client, "u1");

    expect(update).toHaveBeenCalledWith({ store_id: "s1" });
  });

  it("keeps sending accounts without store or role to the dashboard by default", async () => {
    const { client } = fakeClient({ stores: [CENTRO], profile: { store_id: null } });

    await expect(resolvePostLogin(client, "u1")).resolves.toEqual({ kind: "navigate", path: "/dashboard" });
  });

  it("sends a brand-new account to onboarding when asked, like the email signup", async () => {
    const { client } = fakeClient({ stores: [CENTRO], profile: { store_id: null } });

    await expect(resolvePostLogin(client, "u1", { sendNewAccountsToOnboarding: true })).resolves.toEqual({
      kind: "navigate",
      path: "/onboarding",
    });
  });
});
