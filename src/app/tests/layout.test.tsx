import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { SessionControl } from "@/features/session/SessionControl";
import { initI18n } from "@/shared/i18n";
import { appRoutes } from "../router/routes";
import { Providers } from "../providers/Providers";

vi.mock("@/components/Header/Header", { spy: true });
vi.mock("@/components/Footer/Footer", { spy: true });
vi.mock("@/features/session/SessionControl", { spy: true });

afterEach(cleanup);

it("switches audiences without rendering the header, footer or account again", async () => {
  await initI18n("ru");
  const user = userEvent.setup();
  const router = createMemoryRouter(appRoutes, { initialEntries: ["/montenegro/ru"] });
  render(
    <Providers>
      <RouterProvider router={router} />
    </Providers>,
  );
  const unchanged = [Header, Footer, SessionControl];
  for (const component of unchanged) expect(component).toHaveBeenCalled();
  vi.clearAllMocks();
  const link = within(screen.getByRole("banner")).getByRole("link", { name: "Исполнителям" });
  for (const heading of ["Исполнителям", "Заказчикам"]) {
    await user.click(link);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(heading);
    expect(document.activeElement).toBe(link);
    for (const component of unchanged) expect(component).not.toHaveBeenCalled();
  }
});
