import { test, expect, type Page } from "@playwright/test";

const clickButton = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).click();
async function scenario(page: Page, key: string, value: string) {
  await clickButton(page, "Сценарии");
  await page.getByLabel(key).selectOption(value);
  await clickButton(page, "Готово");
}

test("mock profile follows SPA links to a standalone page and back", async ({ page }) => {
  await page.goto("/ru/dev/mocks");
  await scenario(page, "Пользователь", "provider");
  await page.getByRole("link", { name: "Страницы", exact: true }).click();
  await page.getByRole("link", { name: "Главная · /ru" }).click();
  await expect(page.locator("main > h1")).toHaveText("Главная");
  await expect(page.getByRole("navigation", { name: "Разработка" })).toHaveCount(0);
  await page.getByRole("button", { name: "Marko Jović" }).click();
  await page.getByRole("link", { name: "Кабинет исполнителя" }).click();
  await expect(page).toHaveURL(/\/ru\/provider$/);
  await expect(page.locator("h1")).toHaveText("Кабинет исполнителя");
  await page.goBack();
  await expect(page.getByText("Marko Jović")).toBeVisible();
});

test("mock data, error, role switch and reset stay in the browser", async ({ page }) => {
  const failures: string[] = [];
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("response", (response) => {
    if (new URL(response.url()).pathname.startsWith("/api/") && !response.fromServiceWorker())
      failures.push(response.url());
  });
  await page.goto("/ru/dev/mocks");
  await scenario(page, "Пользователь", "customer");
  await expect(page.getByText("Анна Волкова")).toBeVisible();
  await page.getByLabel("Тестовая заявка").fill("Собрать тестовый стол");
  await clickButton(page, "Добавить");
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
  await clickButton(page, "Выйти");
  await expect(page.getByRole("link", { name: "Войти" })).toBeVisible();
  await clickButton(page, "Сценарии");
  await clickButton(page, "Сбросить");
  await clickButton(page, "Готово");
  await scenario(page, "Пользователь", "customer");
  await page.getByLabel("Источник").selectOption("requests");
  await expect(page.locator("pre")).toContainText("DEMO-101");
  await expect(page.locator("pre")).not.toContainText("Собрать тестовый стол");
  expect(failures).toEqual([]);
});

test("a guest can preview long lists without changing the saved data", async ({ page }) => {
  await page.goto("/ru/dev/mocks");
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

test("mobile pages, fields, modal and keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/ru/dev/mocks");
  await expect(page.getByRole("link", { name: "Войти" })).toBeVisible();
  await scenario(page, "Пользователь", "multi");
  await expect(page.getByText("Александра Константинопольская", { exact: true })).toBeVisible();
  for (const label of ["Моки", "Страницы", "Компоненты"]) {
    await page.getByRole("link", { name: label, exact: true }).click();
    await expect(page.locator("h1")).toHaveText(label);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  }
  await page.getByLabel("Имя", { exact: true }).fill("Тест");
  await page.getByLabel("Город").selectOption("Kotor");
  await clickButton(page, "Отключить поля");
  await expect(page.getByLabel("Город")).toBeDisabled();
  await clickButton(page, "Включить поля");
  await expect(page.getByLabel("Город")).toHaveValue("Kotor");
  await expect(page.getByLabel("Имя", { exact: true })).toHaveValue("Тест");
  await clickButton(page, "Открыть окно");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Открыть окно" })).toBeFocused();
});

test("the development footer opens the interactive UI gallery", async ({ page }) => {
  await page.goto("/ru");
  await page.getByRole("link", { name: "UI-компоненты" }).click();
  await expect(page).toHaveURL(/\/ru\/dev\/ui$/);
  await page.getByLabel("Без звонка").check();
  await page.getByLabel("Завтра").check();
  await expect(page.getByLabel("Сегодня")).not.toBeChecked();
  await page.getByText("Где проверить статус?").click();
  await expect(page.getByRole("link", { name: "Открыть мои заявки" })).toBeVisible();
  await clickButton(page, "Разделы");
  await page.getByRole("link", { name: "Прокат авто" }).click();
  await expect(page).toHaveURL(/\/ru\/car-rental$/);
});
