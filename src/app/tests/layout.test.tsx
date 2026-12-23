import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { SessionControl } from "@/features/session/SessionControl";
import { ForCustomersPage } from "@/pages/ForCustomersPage/ForCustomersPage";
import { ForProvidersPage } from "@/pages/ForProvidersPage/ForProvidersPage";
import { pages } from "@/shared/config/routes";
import { initI18n } from "@/shared/i18n";
import { RootLayout } from "../layouts/RootLayout";
import { Providers } from "../providers/Providers";

vi.mock("@/components/Header/Header", { spy: true });
vi.mock("@/components/Footer/Footer", { spy: true });
vi.mock("@/features/session/SessionControl", { spy: true });

afterEach(cleanup);

it("switches audiences without rendering the header, footer or account again", async () => {
  await initI18n("ru");
  const user = userEvent.setup();
  render(
    <Providers>
      <MemoryRouter initialEntries={["/ru"]}>
        <Routes>
          <Route element={<RootLayout />}>
            <Route path=":lang">
              <Route index element={<ForCustomersPage />} />
              <Route path={pages.forProviders} element={<ForProvidersPage />} />
            </Route>
          </Route>
        </Routes>
      </MemoryRouter>
    </Providers>,
  );
  const unchanged = [Header, Footer, SessionControl];
  for (const component of unchanged) expect(component).toHaveBeenCalled();
  vi.clearAllMocks();
  const button = screen.getByRole("button", { name: "Исполнителям" });
  for (const heading of ["Исполнителям", "Заказчикам"]) {
    await user.click(button);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(heading);
    expect(document.activeElement).toBe(button);
    for (const component of unchanged) expect(component).not.toHaveBeenCalled();
  }
});
