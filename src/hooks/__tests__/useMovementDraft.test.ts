import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useState } from "react";
import { useMovementDraft, type MovementDraft } from "@/hooks/useMovementDraft";

const empty: MovementDraft = {
  fecha: "2026-12-24", tipo: "Entrada - Compra", facturaNo: "", nota: "", proveedor: "",
  selectedProductForItem: "", itemQty: "", itemTotal: "", addedItems: [], totalPagado: "", saleDeCaja: false, registeredTotal: 0,
};

function setup(userId: string) {
  return renderHook(
    ({ user }) => {
      const [draft, setDraft] = useState(empty);
      const saved = useMovementDraft(user, "store-1", draft, (next) => setDraft(next ?? empty));
      return { draft, setDraft, ...saved };
    },
    { initialProps: { user: userId } },
  );
}

const write = (hook: ReturnType<typeof setup>, facturaNo: string) =>
  act(() => hook.result.current.setDraft({ ...empty, facturaNo }));

describe("useMovementDraft", () => {
  beforeEach(() => localStorage.clear());

  it("recupera lo escrito al volver a entrar", () => {
    const first = setup("ana");
    write(first, "F-1");
    first.unmount();

    const again = setup("ana");
    expect(again.result.current.draft.facturaNo).toBe("F-1");
    expect(again.result.current.savedAt).not.toBeNull();
  });

  it("cada usuario ve solo su borrador", () => {
    const hook = setup("ana");
    write(hook, "F-ANA");

    hook.rerender({ user: "luis" });
    expect(hook.result.current.draft.facturaNo).toBe("");
    write(hook, "F-LUIS");

    hook.rerender({ user: "ana" });
    expect(hook.result.current.draft.facturaNo).toBe("F-ANA");
  });

  it("descartar lo borra definitivamente", () => {
    const hook = setup("ana");
    write(hook, "F-1");
    act(() => hook.result.current.discard());

    expect(hook.result.current.savedAt).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  it("guarda el borrador aunque solo se haya elegido el producto", () => {
    const hook = setup("ana");
    act(() => hook.result.current.setDraft({ ...empty, selectedProductForItem: "p1" }));
    hook.unmount();

    expect(setup("ana").result.current.draft.selectedProductForItem).toBe("p1");
  });

  it("no guarda un formulario sin datos", () => {
    setup("ana");
    expect(localStorage.length).toBe(0);
  });
});
