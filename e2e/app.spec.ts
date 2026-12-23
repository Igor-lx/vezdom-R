import { brand, glossary } from "../src/shared/i18n/glossary";
import { test, expect } from "@playwright/test";

test("the app opens the home page directly with no development UI", async ({ page }) => {
  const tools: string[] = [];
  page.on("request", (r) => {
    if (new URL(r.url()).pathname.includes("/src/dev/") && !r.url().includes("/src/dev/routes.ts"))
      tools.push(r.url());
  });
  await page.goto("/?from=start#top");
  await expect(page).toHaveURL(/\/ru\?from=start#top$/);
  await expect(page.locator("main > h1")).toHaveText("Заказчикам");
  await expect(page).toHaveTitle("Заказчикам · VEZDOM");
  await expect(page.getByRole("navigation", { name: "Разработка" })).toHaveCount(0);
  await expect(page.getByText("Сценарии")).toHaveCount(0);
  await page.getByRole("link", { name: "Войти" }).click();
  await expect(page).toHaveURL(/\/ru\/sign-in$/);
  await expect(page.locator("h1")).toHaveText("Войти");
  await page.getByRole("link", { name: "VEZDOM" }).click();
  await expect(page.locator("h1")).toHaveText("Заказчикам");
  expect(tools).toEqual([]);
});

test("direct URL, language, back, office and unknown paths", async ({ page }) => {
  await page.goto("/ru/services/cleaning?ref=test#section");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Уборка/);
  await page.getByRole("button", { name: /Русский|^RU$/ }).click();
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en\/services\/cleaning\?ref=test#section$/);
  await expect(page.locator("h1")).toContainText("Cleaning");
  await page.goBack();
  await expect(page.locator("h1")).toContainText("Уборка");
  await page.goto("/_office?lang=ru");
  await expect(page.locator("h1")).toHaveText("Кабинет менеджера");
  await page.goto("/_office/customers?lang=me");
  await expect(page.locator("html")).toHaveAttribute("lang", "cnr-Latn");
  await expect(page.locator("h1")).toHaveText("Naručioci");
  for (const path of ["/ru/services/bad", "/de", "/ru/unknown"]) {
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
  await page.goto("/en");
  await expect(page.getByRole("alert")).toContainText("Unable to open the page");
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  expect(requests).toEqual([]);
});

test("the primary header button follows the audience, locale and browser history", async ({
  page,
}) => {
  await page.goto("/");
  const banner = page.getByRole("banner");
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toHaveText("Заказчикам");
  const toggle = banner.getByRole("button", { name: "Исполнителям" });
  await expect(toggle).toHaveCSS("background-color", "rgb(20, 62, 53)");
  await toggle.click();
  await expect(page).toHaveURL(/\/ru\/partners$/);
  await expect(title).toHaveText("Исполнителям");
  await expect(banner.getByRole("button", { name: "Заказчикам" })).toBeFocused();
  await page.goBack();
  await expect(title).toHaveText("Заказчикам");
  await page.goForward();
  await expect(title).toHaveText("Исполнителям");
  await banner.getByRole("button", { name: /Русский/ }).click();
  await banner.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en\/partners$/);
  await expect(page).toHaveTitle(glossary.translation.forProviders.en + " · " + brand);
  await banner.getByRole("button", { name: "For customers" }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(title).toHaveText("For customers");
  await banner.getByRole("button", { name: glossary.translation.forProviders.en }).click();
  await banner.getByRole("link", { name: "VEZDOM" }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(title).toHaveText("For customers");
  await page.goto("/me/partners");
  await expect(title).toHaveText("Za izvođače");
  await banner.getByRole("button", { name: "Za naručioce" }).click();
  await expect(page).toHaveURL(/\/me$/);
  await expect(title).toHaveText("Za naručioce");
  await expect(banner.getByRole("button", { name: "Za izvođače" })).toBeVisible();
  await page.goto("/me/unknown");
  await expect(banner.getByRole("button", { name: /Za izvođače|Za naručioce/ })).toHaveCount(0);
  await page.getByRole("link", { name: "Na početnu" }).click();
  await expect(page).toHaveURL(/\/me$/);
  await expect(title).toHaveText("Za naručioce");
});
