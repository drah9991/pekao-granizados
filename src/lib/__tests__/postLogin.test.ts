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

  // Solo entra personal invitado: una cuenta sin rol ni sede (registro público, primer acceso con
  // Google, cliente de la app móvil) no tiene nada que hacer en el POS.
  it("rejects an account without role or store", async () => {
    const { client, update } = fakeClient({ stores: [CENTRO], profile: { store_id: null } });

    await expect(resolvePostLogin(client, "u1")).resolves.toEqual({ kind: "not-enabled" });
    expect(update).not.toHaveBeenCalled();
  });

  it("rejects an account whose profile was never created", async () => {
    const { client } = fakeClient({ stores: [CENTRO], profile: null });

    await expect(resolvePostLogin(client, "u1")).resolves.toEqual({ kind: "not-enabled" });
  });

  it("lets in an account with a store even without a role", async () => {
    const { client } = fakeClient({ stores: [CENTRO], profile: { store_id: "s1" } });

    await expect(resolvePostLogin(client, "u1")).resolves.toEqual({ kind: "navigate", path: "/dashboard" });
  });

  it("lets in a superadmin without store", async () => {
    const { client } = fakeClient({ stores: [CENTRO, NORTE], profile: { store_id: null, is_superadmin: true } });

    await expect(resolvePostLogin(client, "u1")).resolves.toEqual({ kind: "choose-store", stores: [CENTRO, NORTE] });
  });
});
