import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { initI18n } from "@/shared/i18n";
import { Button } from "@/shared/ui";
import { SessionControl } from "../SessionControl";
import { sessionAction } from "../actions";

vi.mock("../actions", { spy: true });
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

it("does not render session buttons when only the dialog opens or closes", async () => {
  await initI18n("ru");
  const user = userEvent.setup();
  const client = new QueryClient();
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <SessionControl>{({ onClose }) => <Button onClick={onClose}>Close</Button>}</SessionControl>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  expect(sessionAction).toHaveBeenCalled();
  vi.clearAllMocks();
  for (const name of ["Войти", "Регистрация"]) {
    await user.click(screen.getByRole("button", { name }));
    await user.click(screen.getByRole("button", { name: "Close" }));
  }
  expect(sessionAction).not.toHaveBeenCalled();
});
