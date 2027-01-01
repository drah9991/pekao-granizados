import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { ACCOUNT_EXISTS_MESSAGE, createStaffAccount, type NewStaffAccount } from "../createStaffAccount";

type Client = SupabaseClient<Database>;

const account: NewStaffAccount = {
  email: "cajero@example.com",
  password: "secreto-123",
  name: "Cajero",
  storeId: "store-1",
  documentId: "123",
  consentHabeasData: true,
  role: "cashier" as NewStaffAccount["role"],
};

function fakeSignUpClient(user: unknown, error: unknown = null) {
  const signUp = vi.fn().mockResolvedValue({ data: { user, session: user ? {} : null }, error });
  return { client: { auth: { signUp } } as unknown as Client, signUp };
}

function fakeAdminClient(errors: { profile?: unknown; role?: unknown } = {}) {
  const calls: { table: string; op: string; payload: unknown; id?: string }[] = [];
  const from = vi.fn((table: string) => ({
    update: (payload: unknown) => ({
      eq: (_col: string, id: string) => {
        calls.push({ table, op: "update", payload, id });
        return Promise.resolve({ error: errors.profile ?? null });
      },
    }),
    insert: (payload: unknown) => {
      calls.push({ table, op: "insert", payload });
      return Promise.resolve({ error: errors.role ?? null });
    },
  }));
  const signUp = vi.fn();
  return { client: { from, auth: { signUp } } as unknown as Client, calls, signUp };
}

describe("createStaffAccount", () => {
  it("registra con el cliente aparte y asigna sede y rol con el del administrador", async () => {
    const signUpClient = fakeSignUpClient({ id: "new-user", identities: [{ id: "i1" }] });
    const admin = fakeAdminClient();

    await expect(createStaffAccount(admin.client, account, signUpClient.client)).resolves.toBe("new-user");

    expect(signUpClient.signUp).toHaveBeenCalledWith({
      email: account.email,
      password: account.password,
      options: { data: { name: account.name } },
    });
    // El cliente global (sesión del administrador) nunca registra.
    expect(admin.signUp).not.toHaveBeenCalled();
    expect(admin.calls).toEqual([
      {
        table: "profiles",
        op: "update",
        payload: { store_id: "store-1", document_id: "123", consent_habeas_data: true },
        id: "new-user",
      },
      { table: "user_roles", op: "insert", payload: { user_id: "new-user", role: account.role } },
    ]);
  });

  it("avisa cuando el correo ya tiene cuenta y no toca perfil ni rol", async () => {
    const signUpClient = fakeSignUpClient({ id: "fake", identities: [] });
    const admin = fakeAdminClient();

    await expect(createStaffAccount(admin.client, account, signUpClient.client)).rejects.toThrow(
      ACCOUNT_EXISTS_MESSAGE,
    );
    expect(admin.calls).toEqual([]);
  });

  it("propaga el error del registro", async () => {
    const signUpClient = fakeSignUpClient(null, new Error("Password should be at least 6 characters"));
    const admin = fakeAdminClient();

    await expect(createStaffAccount(admin.client, account, signUpClient.client)).rejects.toThrow("Password");
    expect(admin.calls).toEqual([]);
  });

  it("propaga el error al asignar el rol", async () => {
    const signUpClient = fakeSignUpClient({ id: "new-user", identities: [{ id: "i1" }] });
    const admin = fakeAdminClient({ role: new Error("permission denied for table user_roles") });

    await expect(createStaffAccount(admin.client, account, signUpClient.client)).rejects.toThrow(
      "permission denied",
    );
  });
});
