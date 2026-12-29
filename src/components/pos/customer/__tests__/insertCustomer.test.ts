import { beforeEach, describe, expect, it, vi } from "vitest";
import { createCustomer } from "../customerApi";

const insert = vi.fn();
const single = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      insert: (rows: unknown[]) => {
        insert(rows[0]);
        return { select: () => ({ single }) };
      },
    }),
  },
}));

const input = { name: " Ana ", documentId: "", phone: "", email: "", consentHabeasData: true };
const created = { data: { id: "c1" }, error: null };

describe("createCustomer con sede", () => {
  beforeEach(() => vi.clearAllMocks());

  it("envía la sede (producción la exige)", async () => {
    single.mockResolvedValue(created);
    await createCustomer(input, "store-1");

    expect(insert).toHaveBeenCalledTimes(1);
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ name: "Ana", store_id: "store-1" }));
  });

  it("reintenta sin sede si la base no tiene esa columna", async () => {
    single.mockResolvedValueOnce({ data: null, error: { code: "PGRST204" } }).mockResolvedValue(created);

    await expect(createCustomer(input, "store-1")).resolves.toEqual({ id: "c1" });
    expect(insert.mock.calls[1][0]).not.toHaveProperty("store_id");
  });

  it("guarda la autorización de datos, también al reintentar sin sede", async () => {
    single.mockResolvedValueOnce({ data: null, error: { code: "PGRST204" } }).mockResolvedValue(created);
    await createCustomer(input, "store-1");

    expect(insert.mock.calls.map(([row]) => row.consent_habeas_data)).toEqual([true, true]);
  });

  it("no reintenta ante otros errores", async () => {
    single.mockResolvedValue({ data: null, error: { code: "42501", message: "denegado" } });

    await expect(createCustomer(input, "store-1")).rejects.toMatchObject({ code: "42501" });
    expect(insert).toHaveBeenCalledTimes(1);
  });
});
