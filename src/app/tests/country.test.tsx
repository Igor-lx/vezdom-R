import { afterEach, beforeEach, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { useCountryPlaceholders } from "@/features/location/useCountryPlaceholders";
import { initI18n } from "@/shared/i18n";
import { localize } from "@/shared/config/locale";
import { RootLayout } from "../layouts/RootLayout";
import { appRoutes } from "../router/routes";
import { Providers } from "../providers/Providers";

vi.mock(import("@/shared/config/tuning/layout"), async (importOriginal) => ({
  ...(await importOriginal()),
  SHOW_PAGE_COUNTRY: true,
}));

beforeEach(() => {
  vi.stubGlobal("scrollTo", vi.fn());
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("switches the country alone, including section links, translations and search URLs", async () => {
  await initI18n("ru");
  const router = createMemoryRouter(appRoutes, {
    initialEntries: ["/montenegro/ru/partners?ref=test#top"],
  });
  render(
    <Providers>
      <RouterProvider router={router} />
    </Providers>,
  );
  const pageCountry = () => document.querySelector("[data-country]")?.textContent;
  const canonical = () =>
    document.head.querySelector('link[rel="canonical"]')?.getAttribute("href");
  expect(pageCountry()).toBe("Черногория");
  const home = screen.getByRole("link", { name: "Главная" });
  home.focus();
  expect(canonical()).toBe("https://vezdom.com/montenegro/ru/partners");
  const to = localize(router.state.location, { country: "serbia" });
  expect(to).toBe("/serbia/ru/partners?ref=test#top");
  const user = userEvent.setup();
  const header = within(screen.getByRole("banner"));
  const countryButton = header.getByRole("button", { name: "Страна Черногория" });
  await user.click(countryButton);
  const target = header.getByRole("link", { name: "Сербия" });
  expect(target.getAttribute("href")).toBe(to);
  await user.click(target);
  expect(pageCountry()).toBe("Сербия");
  expect(header.getByRole("button", { name: "Страна Сербия" })).toBe(countryButton);
  expect(countryButton.getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(countryButton);
  await user.click(header.getByRole("button", { name: "Раздел Исполнителям" }));
  expect(screen.getByRole("link", { name: "Главная" }).getAttribute("href")).toBe(
    "/serbia/ru/partners",
  );
  expect(
    within(screen.getByRole("banner"))
      .getByRole("link", { name: "Заказчикам" })
      .getAttribute("href"),
  ).toBe("/serbia/ru");
  home.focus();
  const footer = within(screen.getByRole("contentinfo"));
  expect(footer.getByText("4. Proleterske bb, Budva, Crna Gora")).toBeTruthy();
  expect(footer.getByRole("link", { name: "+382 68 414 264" }).getAttribute("href")).toBe(
    "tel:+38268414264",
  );
  expect(footer.getByRole("link", { name: "info@vezdom.com" }).getAttribute("href")).toBe(
    "mailto:info@vezdom.com",
  );
  expect(footer.getByRole("link", { name: "English" }).getAttribute("href")).toBe(
    "/serbia/en/partners?ref=test#top",
  );
  expect(canonical()).toBe("https://vezdom.com/serbia/ru/partners");
  expect(document.head.querySelector('link[hreflang="ru-ME"]')?.getAttribute("href")).toBe(
    "https://vezdom.com/montenegro/ru/partners",
  );
  expect(document.head.querySelector('link[hreflang="ru-RS"]')?.getAttribute("href")).toBe(
    canonical(),
  );
  await act(() => router.navigate(localize(router.state.location, { lang: "en" })));
  expect(document.activeElement).toBe(home);
  expect(home.getAttribute("href")).toBe("/serbia/en/partners");
  expect(pageCountry()).toBe("Serbia");
  expect(canonical()).toBe("https://vezdom.com/serbia/en/partners");
  await act(() => router.navigate(-1));
  expect(pageCountry()).toBe("Сербия");
  await act(() => router.navigate(-1));
  expect(pageCountry()).toBe("Черногория");
});

function PlaceholderPreview() {
  const { city, contact } = useCountryPlaceholders();
  return (
    <>
      <span>{city}</span>
      <span>{contact}</span>
    </>
  );
}

it("gets city examples and the calling code from the country, wording from the language", async () => {
  await initI18n("ru");
  const router = createMemoryRouter(
    [
      {
        Component: RootLayout,
        children: [{ path: ":country/:lang", Component: PlaceholderPreview }],
      },
    ],
    { initialEntries: ["/montenegro/ru"] },
  );
  render(
    <Providers>
      <RouterProvider router={router} />
    </Providers>,
  );
  expect(screen.getByText("Например, Будва, Бечичи")).toBeTruthy();
  expect(within(screen.getByRole("main")).getByText(/^\+382/)).toBeTruthy();
  await act(() => router.navigate("/serbia/ru"));
  expect(screen.getByText("Например, Белград, Нови-Сад")).toBeTruthy();
  expect(within(screen.getByRole("main")).getByText(/^\+381/)).toBeTruthy();
  await act(() => router.navigate("/serbia/en"));
  expect(screen.getByText("For example, Belgrade, Novi Sad")).toBeTruthy();
  expect(within(screen.getByRole("main")).getByText(/^\+381/)).toBeTruthy();
});
