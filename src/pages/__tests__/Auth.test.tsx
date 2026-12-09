import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/context/BrandingContext", () => ({
  useBranding: () => ({ logoUrl: null, brandName: "Pekao Test", isLoadingBranding: false }),
}));

const { handleGoogleLogin, completeOAuthLogin } = vi.hoisted(() => ({
  handleGoogleLogin: vi.fn(),
  completeOAuthLogin: vi.fn(),
}));

vi.mock("@/hooks/useAuthPage", () => ({
  GOOGLE_RETURN_PARAM: "oauth",
  useAuthPage: () => ({
    isLoading: false,
    rememberMe: false,
    setRememberMe: vi.fn(),
    storeModalIsOpen: false,
    setStoreModalIsOpen: vi.fn(),
    availableStores: [],
    handleSelectStoreAndProceed: vi.fn(),
    handleLogin: vi.fn(),
    handleGoogleLogin,
    completeOAuthLogin,
  }),
}));

import Auth from "../Auth";

const renderAuth = (entry = "/auth") =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <Auth />
    </MemoryRouter>,
  );

const visibleButton = (name: RegExp) =>
  screen.getAllByRole("button", { name }).find((el) => !el.closest("[hidden]"));

describe("Auth page", () => {
  beforeEach(() => {
    handleGoogleLogin.mockReset();
    completeOAuthLogin.mockReset();
  });

  it("offers signing in with Google", async () => {
    const user = userEvent.setup();
    renderAuth();

    await user.click(screen.getByRole("button", { name: /continuar con google/i }));
    expect(handleGoogleLogin).toHaveBeenCalledTimes(1);
  });

  it("finishes the Google sign-in when Google sends the user back", () => {
    renderAuth("/auth?oauth=google");

    expect(completeOAuthLogin).toHaveBeenCalledTimes(1);
  });

  it("does not try to finish a Google sign-in on a normal visit", () => {
    renderAuth();

    expect(completeOAuthLogin).not.toHaveBeenCalled();
  });

  it("opens on the login form", () => {
    renderAuth();

    expect(visibleButton(/ingresar al sistema/i)).toBeVisible();
    expect(screen.queryByRole("button", { name: /registrar en el sistema/i })).not.toBeInTheDocument();
  });

  // Solo personal invitado: el alta la hace un administrador.
  it("does not offer public signup", () => {
    renderAuth();

    expect(screen.queryByRole("radio", { name: /registro/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /registrar en el sistema/i })).not.toBeInTheDocument();
  });

  it("shows the store brand name", () => {
    renderAuth();

    expect(screen.getAllByText(/pekao test/i).length).toBeGreaterThan(0);
  });
});
