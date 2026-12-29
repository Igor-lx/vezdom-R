import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useContext } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { sessionOptions } from "@/entities/session";
import { sessionFor } from "@/mocks/data/scenarios";
import { defaultLocale } from "@/shared/config/locale";
import { initI18n } from "@/shared/i18n";
import { Button } from "@/shared/ui";
import { SessionButtons, SessionControl } from "../SessionControl";
import { GuestAccessContext, SessionActionsContext } from "../accessContext";
import { sessionAction } from "../actions";

vi.mock("../actions", { spy: true });
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

it.each(["guest", "provider"] as const)(
  "keeps both context subscriptions stable across %s dialogs",
  async (profile) => {
    vi.stubGlobal("__DEV_TOOLS__", true);
    await initI18n("ru");
    const user = userEvent.setup();
    const client = new QueryClient();
    client.setQueryData(sessionOptions(defaultLocale).queryKey, {
      ...sessionFor(profile, defaultLocale),
      session_revision: 1,
    });
    const headerRender = vi.fn();
    const guestRender = vi.fn();
    function HeaderSubscriber() {
      headerRender(useContext(SessionActionsContext));
      return <SessionButtons />;
    }
    function GuestSubscriber() {
      guestRender(useContext(GuestAccessContext));
      return null;
    }
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <SessionControl dialog={({ onClose }) => <Button onClick={onClose}>Close</Button>}>
            <HeaderSubscriber />
            <GuestSubscriber />
          </SessionControl>
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(sessionAction).toHaveBeenCalled();
    expect(headerRender).toHaveBeenCalled();
    expect(guestRender).toHaveBeenCalled();
    vi.clearAllMocks();
    const triggers = profile === "guest" ? ["Войти", "Регистрация"] : [/Сменить аккаунт/];
    for (const name of triggers) {
      await user.click(screen.getByRole("button", { name }));
      await user.click(screen.getByRole("button", { name: "Close" }));
    }
    expect(headerRender).not.toHaveBeenCalled();
    expect(guestRender).not.toHaveBeenCalled();
    expect(sessionAction).not.toHaveBeenCalled();
  },
);
