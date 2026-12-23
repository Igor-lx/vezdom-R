import { test, expect, type Page } from "@playwright/test";

const tab = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();
async function scenario(page: Page, key: string, value: string) {
  await tab(page, "Сценарии");
  await page.getByLabel(key).selectOption(value);
  await tab(page, "Готово");
}

test("direct URL, language, back, office and unknown paths", async ({ page }) => {
  await page.goto("/ru/services/cleaning?ref=test#section");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Уборка/);
  await page.getByRole("button", { name: /Русский|^RU$/ }).click();
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en\/services\/cleaning\?ref=test#section$/);
  await expect(page.locator("h1")).toContainText("Cleaning");
  await page.goBack();
  await expect(page.locator("h1")).toContainText("Уборка");
  await page.getByLabel("Страница").selectOption("/_office?lang=ru");
  await expect(page.locator("h1")).toHaveText("Кабинет менеджера");
  await page.goto("/_office/customers?lang=me");
  await expect(page.locator("html")).toHaveAttribute("lang", "cnr-Latn");
  await expect(page.locator("h1")).toHaveText("Naručioci");
  for (const path of ["/ru/services/bad", "/de", "/ru/unknown"]) {
    await page.goto(path);
    await expect(page.locator("h1")).toContainText("404");
  }
});

test("login, data, error, role switch and reset stay in the browser", async ({ page }) => {
  const failures: string[] = [];
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("response", (response) => {
    if (new URL(response.url()).pathname.startsWith("/api/") && !response.fromServiceWorker())
      failures.push(response.url());
  });
  await page.goto("/");
  await tab(page, "Войти");
  await expect(page.getByText("Анна Волкова")).toBeVisible();
  await tab(page, "Данные");
  await page.getByLabel("Тестовая заявка").fill("Собрать тестовый стол");
  await tab(page, "Добавить");
  await expect(page.locator("pre")).toContainText("Собрать тестовый стол");
  await scenario(page, "Ответ API", "error");
  await expect(page.getByRole("alert")).toContainText("500");
  await scenario(page, "Ответ API", "normal");
  await scenario(page, "Пользователь", "multi");
  await expect(page.locator("pre")).not.toContainText("Собрать тестовый стол");
  await page.getByLabel("Источник").selectOption("session");
  await expect(page.locator("pre")).toContainText("/ru/provider");
  await page.getByLabel("Источник").selectOption("companies");
  await expect(page.locator("pre")).toContainText("Demo Rent");
  await page.getByLabel("Источник").selectOption("bookings");
  await expect(page.locator("pre")).toContainText("Demo Compact");
  await page.getByText("Александра Константинопольская", { exact: true }).first().click();
  await tab(page, "Выйти");
  await expect(page.getByRole("button", { name: "Войти" })).toBeVisible();
  await tab(page, "Сценарии");
  await tab(page, "Сбросить");
  await tab(page, "Готово");
  await tab(page, "Войти");
  await page.getByLabel("Источник").selectOption("requests");
  await expect(page.locator("pre")).toContainText("DEMO-101");
  await expect(page.locator("pre")).not.toContainText("Собрать тестовый стол");
  expect(failures).toEqual([]);
});

test("a guest can preview long lists without changing the saved data", async ({ page }) => {
  await page.goto("/ru");
  await tab(page, "Данные");
  await expect(page.getByText("Нет данных")).toBeVisible();
  await scenario(page, "Ответ API", "many");
  await expect(page.locator("pre")).toContainText("BULK-30");
  await page.getByLabel("Источник").selectOption("bookings");
  await expect(page.locator("pre")).toContainText("Demo Compact");
  await expect(page.locator("pre")).toContainText("BULK-30");
  await scenario(page, "Ответ API", "normal");
  await expect(page.getByText("Нет данных")).toBeVisible();
  await page.getByLabel("Источник").selectOption("requests");
  await expect(page.getByText("Нет данных")).toBeVisible();
});

test("mobile stand, fields, modal and keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/ru");
  await expect(page.getByRole("button", { name: "Войти" })).toBeVisible();
  await scenario(page, "Пользователь", "multi");
  await expect(page.getByText("Александра Константинопольская", { exact: true })).toBeVisible();
  for (const label of ["Холст", "Данные", "Компоненты"]) {
    await tab(page, label);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  }
  await page.getByLabel("Имя", { exact: true }).fill("Тест");
  await page.getByLabel("Город").selectOption("Kotor");
  await tab(page, "Отключить поля");
  await expect(page.getByLabel("Город")).toBeDisabled();
  await tab(page, "Включить поля");
  await expect(page.getByLabel("Город")).toHaveValue("Kotor");
  await expect(page.getByLabel("Имя", { exact: true })).toHaveValue("Тест");
  await tab(page, "Открыть окно");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Открыть окно" })).toBeFocused();
});
