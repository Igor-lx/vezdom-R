import { brand, glossary } from "../src/shared/i18n/glossary";
import { test, expect } from "@playwright/test";

test("the app opens the home page directly with no development UI", async ({ page }) => {
  const tools: string[] = [];
  page.on("request", (r) => {
    if (new URL(r.url()).pathname.includes("/src/dev/") && !r.url().includes("/src/dev/routes.ts"))
      tools.push(r.url());
  });
  await page.goto("/?from=start#top");
  await expect(page).toHaveURL(/\/montenegro\/ru\?from=start#top$/);
  await expect(page.locator("main > h1")).toHaveText("Заказчикам");
  await expect(page).toHaveTitle("Заказчикам · VEZDOM");
  await expect(page.getByRole("navigation", { name: "Разработка" })).toHaveCount(0);
  await expect(page.getByText("Сценарии")).toHaveCount(0);
  await page.getByRole("link", { name: "Войти" }).click();
  await expect(page).toHaveURL(/\/montenegro\/ru\/sign-in$/);
  await expect(page.locator("h1")).toHaveText("Войти");
  await page.getByRole("banner").getByRole("link", { name: "VEZDOM", exact: true }).click();
  await expect(page.locator("h1")).toHaveText("Заказчикам");
  expect(tools).toEqual([]);
});

test("direct URL, language, back, office and unknown paths", async ({ page }) => {
  await page.goto("/montenegro/ru/services/cleaning?ref=test#section");
  const country = page.locator("[data-country]");
  await expect(country).toHaveText("Черногория");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Уборка и химчистка");
  await expect(page).toHaveTitle("Уборка и химчистка · VEZDOM");
  await page.getByRole("button", { name: /Русский|^RU$/ }).click();
  await page.getByRole("banner").getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/montenegro\/en\/services\/cleaning\?ref=test#section$/);
  await expect(country).toHaveText("Montenegro");
  await expect(page.locator("h1")).toHaveText("Cleaning and upholstery care");
  await page.goBack();
  await expect(country).toHaveText("Черногория");
  await expect(page.locator("h1")).toHaveText("Уборка и химчистка");
  await page.goto("/montenegro/ru/_office");
  await expect(page.locator("h1")).toHaveText("Кабинет менеджера");
  await page.goto("/montenegro/me/_office/customers");
  await expect(page.locator("html")).toHaveAttribute("lang", "cnr-Latn");
  await expect(page.locator("h1")).toHaveText("Naručioci");
  for (const path of ["/montenegro/ru/services/bad", "/de", "/montenegro/ru/unknown"]) {
    await page.goto(path);
    await expect(page.locator("h1")).toContainText("404");
  }
});

test("a failed development worker does not leave a blank app or leak API calls", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (r) => {
    if (new URL(r.url()).pathname.startsWith("/api/")) requests.push(r.url());
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "serviceWorker", { value: undefined });
  });
  await page.goto("/montenegro/en");
  await expect(page.getByRole("alert")).toContainText("Unable to open the page");
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  expect(requests).toEqual([]);
});

test("the header navigation link follows the audience, locale and browser history", async ({
  page,
}) => {
  await page.goto("/");
  const banner = page.getByRole("banner");
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toHaveText("Заказчикам");
  const toggle = banner.getByRole("link", { name: "Исполнителям" });
  await expect(toggle).toHaveAttribute("href", "/montenegro/ru/partners");
  await expect(toggle).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(toggle).toHaveCSS("text-decoration-line", "none");
  await toggle.hover();
  await expect(toggle).toHaveCSS("text-decoration-line", "underline");
  await toggle.press("Enter");
  await expect(page).toHaveURL(/\/montenegro\/ru\/partners$/);
  await expect(title).toHaveText("Исполнителям");
  const back = banner.getByRole("link", { name: "Заказчикам" });
  await expect(back).toBeFocused();
  await expect(back).toHaveAttribute("href", "/montenegro/ru");
  await expect(back).not.toHaveAttribute("aria-current", "page");
  await page.goBack();
  await expect(title).toHaveText("Заказчикам");
  await page.goForward();
  await expect(title).toHaveText("Исполнителям");
  await banner.getByRole("button", { name: /Русский/ }).click();
  await banner.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/montenegro\/en\/partners$/);
  await expect(page).toHaveTitle(glossary.translation.forProviders.en + " · " + brand);
  await banner.getByRole("link", { name: "For customers" }).click();
  await expect(page).toHaveURL(/\/montenegro\/en$/);
  await expect(title).toHaveText("For customers");
  await banner.getByRole("link", { name: glossary.translation.forProviders.en }).click();
  await banner.getByRole("link", { name: "VEZDOM" }).click();
  await expect(page).toHaveURL(/\/montenegro\/en$/);
  await expect(title).toHaveText("For customers");
  await page.goto("/montenegro/me/partners");
  await expect(title).toHaveText("Za izvođače");
  await banner.getByRole("link", { name: "Za naručioce" }).click();
  await expect(page).toHaveURL(/\/montenegro\/me$/);
  await expect(title).toHaveText("Za naručioce");
  await expect(banner.getByRole("link", { name: "Za izvođače" })).toBeVisible();
  await page.goto("/montenegro/me/unknown");
  await expect(banner.getByRole("link", { name: /Za izvođače|Za naručioce/ })).toHaveCount(0);
  await page.getByRole("link", { name: "Na početnu" }).click();
  await expect(page).toHaveURL(/\/montenegro\/me$/);
  await expect(title).toHaveText("Za naručioce");
});

test("showcase header reserves two section links without dummy navigation", async ({ page }) => {
  await page.goto("/montenegro/ru");
  const nav = page.getByRole("navigation", { name: "Основная навигация" });
  for (const heading of ["Заказчикам", "Исполнителям"]) {
    await expect(page.locator("h1")).toHaveText(heading);
    const target = heading === "Заказчикам" ? "Исполнителям" : "Заказчикам";
    await expect(nav.getByRole("link")).toHaveText([target, "Услуги", "Как это работает"]);
    const url = page.url();
    for (const name of ["Услуги", "Как это работает"]) {
      const section = nav.getByRole("link", { name, exact: true });
      await expect(section).toBeVisible();
      await expect(section).toBeDisabled();
      expect(await section.getAttribute("href")).toBeNull();
      await section.dispatchEvent("click");
      expect(page.url()).toBe(url);
    }
    await nav.getByRole("link", { name: target }).click();
  }
});

test("breadcrumbs identify every page and lead to the localized section home", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  for (const [path, lang, homePage] of [
    ["/montenegro/ru", "ru", "forCustomers"],
    ["/montenegro/ru/partners", "ru", "forProviders"],
    ["/montenegro/en/partners", "en", "forProviders"],
    ["/montenegro/me/partners", "me", "forProviders"],
    ["/montenegro/ru/provider/profile", "ru", "forProviders"],
    ["/montenegro/en/provider?ref=customer#inbox", "en", "forProviders"],
    ["/montenegro/me/car-rental/company", "me", "forProviders"],
    ["/montenegro/ru/requests", "ru", "forCustomers"],
    ["/montenegro/en/car-rental/providers/demo-rent", "en", "forCustomers"],
    ["/montenegro/me/services/cleaning", "me", "forCustomers"],
    ["/montenegro/en/_office/customers", "en", "forCustomers"],
    ["/montenegro/ru/dev/ui", "ru", "forCustomers"],
    ["/montenegro/me/services/absent", "me", "forCustomers"],
    ["/montenegro/en/unknown", "en", "forCustomers"],
    ["/de/provider", "ru", "forCustomers"],
  ] as const) {
    const homePath = "/montenegro/" + lang + (homePage === "forProviders" ? "/partners" : "");
    await page.goto(path);
    const nav = page.getByRole("navigation", { name: glossary.translation.breadcrumbs[lang] });
    const country = page.locator("[data-country]");
    if (path.startsWith("/montenegro/")) {
      await expect(country).toHaveText(glossary.countryNames.montenegro[lang]);
      const countrySize = await country.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      const crumbSize = await nav
        .locator("ol")
        .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(countrySize).toBeGreaterThan(crumbSize);
      await expect(page.locator("header + [data-country]")).toHaveCount(1);
      const headerBottom = await page
        .getByRole("banner")
        .evaluate((el) => el.getBoundingClientRect().bottom);
      const { top, bottom } = await country.evaluate((el) => {
        const { top, bottom } = el.getBoundingClientRect();
        return { top, bottom };
      });
      const navTop = await nav.evaluate((el) => el.getBoundingClientRect().top);
      expect(top).toBeGreaterThanOrEqual(headerBottom);
      expect(navTop - bottom).toBeGreaterThan(top - headerBottom);
    }
    const home = nav.getByRole("link", { name: glossary.terms.home[lang], exact: true });
    await expect(home).toHaveAttribute("href", homePath);
    await expect(home).toHaveCSS("text-decoration-line", "underline");
    const current = nav.locator('[aria-current="page"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveText(await page.locator("h1").innerText());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
    await home.click();
    await expect(page).toHaveURL(new URL(homePath, page.url()).href);
    await expect(page.locator("h1")).toHaveText(glossary.translation[homePage][lang]);
  }
});

test("the section home survives language changes, reload and browser history", async ({ page }) => {
  await page.goto("/montenegro/ru/provider/profile");
  await page
    .getByRole("banner")
    .getByRole("button", { name: /Русский/ })
    .click();
  await page.getByRole("banner").getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/montenegro\/en\/provider\/profile$/);
  const home = page
    .getByRole("navigation", { name: "Breadcrumbs" })
    .getByRole("link", { name: "Home" });
  await expect(home).toHaveAttribute("href", "/montenegro/en/partners");
  await page.reload();
  await home.click();
  await expect(page).toHaveURL(/\/montenegro\/en\/partners$/);
  await page
    .getByRole("banner")
    .getByRole("link", { name: glossary.translation.forCustomers.en })
    .click();
  await expect(home).toHaveAttribute("href", "/montenegro/en");
  await page.goBack();
  await expect(home).toHaveAttribute("href", "/montenegro/en/partners");
  await page.goForward();
  await expect(home).toHaveAttribute("href", "/montenegro/en");
});

test("unknown countries, languages and unscoped paths stay on a 404", async ({ page }) => {
  for (const path of [
    "/ru",
    "/ru/partners",
    "/unknown/ru/provider",
    "/montenegro/xx/partners",
    "/montenegro",
  ]) {
    await page.goto(path);
    await expect(page.locator("h1")).toContainText("404");
    await expect(page).toHaveURL(path);
    await expect(page.locator("[data-country]")).toHaveCount(0);
    await expect(page.locator("main nav a")).toHaveAttribute("href", "/montenegro/ru");
  }
});

test("public pages have clean regional URLs, private pages and errors have none", async ({
  page,
}) => {
  const canonical = page.locator('head link[rel="canonical"]');
  const alternatives = page.locator('head link[rel="alternate"][hreflang]');
  await page.goto("/montenegro/ru/services/cleaning?ref=test#details");
  await expect(canonical).toHaveAttribute(
    "href",
    "https://vezdom.com/montenegro/ru/services/cleaning",
  );
  await expect(alternatives).toHaveCount(2);
  await expect(page.locator('head link[hreflang="en-ME"]')).toHaveAttribute(
    "href",
    "https://vezdom.com/montenegro/en/services/cleaning",
  );
  await page.getByRole("link", { name: "Главная", exact: true }).click();
  await expect(canonical).toHaveAttribute("href", "https://vezdom.com/montenegro/ru");
  await page.getByRole("link", { name: "Войти" }).click();
  await expect(canonical).toHaveCount(0);
  await expect(alternatives).toHaveCount(0);
  await page.goto("/montenegro/me/partners");
  await expect(canonical).toHaveAttribute("href", "https://vezdom.com/montenegro/me/partners");
  await expect(alternatives).toHaveCount(0);
  for (const path of ["services/missing", "provider", "dev/ui", "example"]) {
    await page.goto("/montenegro/ru/" + path);
    await expect(page.locator("main h1").first()).toBeVisible();
    await expect(canonical).toHaveCount(0);
    await expect(alternatives).toHaveCount(0);
  }
});
