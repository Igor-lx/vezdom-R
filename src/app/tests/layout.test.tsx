import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { Header } from "@/components/Header/Header";
import { HeaderAction } from "@/components/Header/HeaderAction";
import { RequestSection } from "@/components/RequestSection/RequestSection";
import { Footer } from "@/components/Footer/Footer";
import { FooterLanguages } from "@/components/Footer/FooterLanguages";
import { BrandLink } from "@/components/BrandLink/BrandLink";
import { LanguageMenu } from "@/components/Header/LanguageMenu";
import { AudienceMenu } from "@/components/Header/AudienceMenu";
import { HeaderNav } from "@/components/Header/HeaderNav";
import { PageCountry } from "@/components/PageCountry/PageCountry";
import { CookieSettings } from "@/features/privacy/CookieSettings";
import { ForCustomersPage } from "@/pages/ForCustomersPage/ForCustomersPage";
import { sessionOptions } from "@/entities/session";
import { sessionFor } from "@/mocks/data/scenarios";
import { defaultLocale } from "@/shared/config/locale";
import { SHOW_PAGE_COUNTRY } from "@/shared/config/tuning/layout";
import { SessionButtons, SessionControl } from "@/features/session/SessionControl";
import { initI18n } from "@/shared/i18n";
import { glossary } from "@/shared/i18n/glossary";
import { appRoutes } from "../router/routes";
import { Providers } from "../providers/Providers";

vi.mock("@/components/Header/Header", { spy: true });
vi.mock("@/components/Header/HeaderAction", { spy: true });
vi.mock("@/components/RequestSection/RequestSection", { spy: true });
vi.mock("@/components/Footer/Footer", { spy: true });
vi.mock("@/features/session/SessionControl", { spy: true });
vi.mock("@/components/Footer/FooterLanguages", { spy: true });
vi.mock("@/components/BrandLink/BrandLink", { spy: true });
vi.mock("@/components/Header/LanguageMenu", { spy: true });
vi.mock("@/components/Header/AudienceMenu", { spy: true });
vi.mock("@/components/Header/HeaderNav", { spy: true });
vi.mock("@/components/PageCountry/PageCountry", { spy: true });
vi.mock("@/features/privacy/CookieSettings", { spy: true });
vi.mock("@/pages/ForCustomersPage/ForCustomersPage", { spy: true });

beforeEach(() => {
  // JSDOM has no scroll implementation. History positions are checked by Playwright.
  vi.stubGlobal("scrollTo", vi.fn());
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

it("updates cabinet links without rendering the surrounding layout on login, switch or logout", async () => {
  vi.stubGlobal("__DEV_TOOLS__", true);
  await initI18n("ru");
  const client = new QueryClient();
  const key = sessionOptions().queryKey;
  const guest = sessionFor("guest", defaultLocale);
  client.setQueryData(key, guest);
  const router = createMemoryRouter(appRoutes, { initialEntries: ["/montenegro/ru"] });
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  const stable = [
    Header,
    Footer,
    FooterLanguages,
    BrandLink,
    LanguageMenu,
    HeaderNav,
    AudienceMenu,
    CookieSettings,
    ForCustomersPage,
    RequestSection,
  ];
  for (const component of stable) expect(component).toHaveBeenCalled();
  expect(vi.mocked(PageCountry).mock.calls.length > 0).toBe(SHOW_PAGE_COUNTRY);
  const footer = within(screen.getByRole("contentinfo"));
  const cabinetLabels = () =>
    footer.queryAllByRole("link", { name: /кабинет/i }).map((link) => link.textContent);
  expect(cabinetLabels()).toEqual([]);
  const request = within(screen.getByRole("region", { name: "Оформить заявку" }));
  const guestActions = () =>
    request
      .queryAllByRole("button", { name: /^(войдите|зарегистрируйтесь)$/ })
      .map((button) => button.textContent);
  const accessLabels = ["войдите", "зарегистрируйтесь"];
  expect(guestActions()).toEqual(accessLabels);
  for (const [session, labels] of [
    [sessionFor("customer", defaultLocale), ["Личный кабинет"]],
    [sessionFor("provider", defaultLocale), ["Кабинет заказчика", "Кабинет исполнителя"]],
    [guest, []],
  ] as const) {
    vi.clearAllMocks();
    act(() => {
      client.setQueryData(key, session);
    });
    await screen.findByRole("button", { name: session.authenticated ? "Выйти" : "Войти" });
    await waitFor(() => expect(cabinetLabels()).toEqual(labels));
    expect(guestActions()).toEqual(session.authenticated ? [] : accessLabels);
    expect(SessionControl).toHaveBeenCalled();
    expect(SessionButtons).toHaveBeenCalledTimes(1);
    expect(PageCountry).not.toHaveBeenCalled();
    for (const component of stable) expect(component).not.toHaveBeenCalled();
  }
});

it("keeps page subscribers stable for anchors and updates them on a new page", async () => {
  await initI18n("ru");
  const router = createMemoryRouter(appRoutes, { initialEntries: ["/montenegro/ru"] });
  render(
    <Providers>
      <RouterProvider router={router} />
    </Providers>,
  );
  const request = screen.getByRole("region", { name: "Оформить заявку" });
  request.scrollIntoView = vi.fn();
  vi.clearAllMocks();
  await act(async () => {
    await router.navigate("#request");
  });
  expect(request.scrollIntoView).toHaveBeenCalled();
  expect(HeaderAction).not.toHaveBeenCalled();
  expect(SessionButtons).not.toHaveBeenCalled();
  await act(async () => {
    await router.navigate("/montenegro/ru/partners");
  });
  expect(HeaderAction).toHaveBeenCalled();
  expect(SessionButtons).not.toHaveBeenCalled();
});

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
  const banner = within(screen.getByRole("banner"));
  const trigger = banner.getByRole("button", { name: "Раздел Заказчикам" });
  const safety = within(screen.getByRole("contentinfo")).getByRole("link", {
    name: "Безопасность",
  });
  for (const heading of ["Исполнителям", "Заказчикам"]) {
    await user.click(trigger);
    await user.click(banner.getByRole("link", { name: heading }));
    expect(banner.getByRole("button", { name: "Раздел " + heading })).toBe(trigger);
    expect(safety.isConnected).toBe(true);
    expect(safety.getAttribute("href")).toBe(
      heading === "Исполнителям" ? "/montenegro/ru/provider/safety" : "/montenegro/ru/safety",
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      glossary.terms[heading === "Заказчикам" ? "hero.title" : "partners.title"].ru,
    );
    expect(document.activeElement).toBe(trigger);
    for (const component of unchanged) expect(component).not.toHaveBeenCalled();
  }
});
