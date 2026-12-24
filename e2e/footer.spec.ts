import { test, expect } from "@playwright/test";

test("the shared footer keeps service, country, query and fragment when changing language", async ({
  page,
}) => {
  await page.goto("/montenegro/ru/services/cleaning?q=test#details");
  const footer = page.getByRole("contentinfo");
  const original = await footer.elementHandle();
  const languages = footer.getByRole("navigation", { name: "Язык" });
  await expect(languages.getByRole("link")).toHaveText(["Русский", "English", "Crnogorski"]);
  await expect(languages.getByRole("link", { name: "Русский" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  const english = languages.getByRole("link", { name: "English" });
  await expect(english).toHaveAttribute("href", "/montenegro/en/services/cleaning?q=test#details");
  await english.click();
  await expect(page).toHaveURL("/montenegro/en/services/cleaning?q=test#details");
  await expect(footer.getByRole("link", { name: "English" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await footer.getByRole("link", { name: "Crnogorski" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "cnr-Latn");
  await footer.getByRole("link", { name: "Privatnost" }).click();
  await expect(page).toHaveURL("/montenegro/me/privacy");
  await expect(page.getByRole("main")).toContainText("Kako koristimo vaše podatke");
  expect(await original.evaluate((element) => element.isConnected)).toBe(true);
});

test("contacts and language controls fit narrow screens, social actions are inert", async ({
  page,
}) => {
  await page.goto("/montenegro/ru");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: "+382 68 414 264" })).toHaveAttribute(
    "href",
    "tel:+38268414264",
  );
  await expect(footer.getByRole("link", { name: "info@vezdom.com" })).toHaveAttribute(
    "href",
    "mailto:info@vezdom.com",
  );
  await expect(footer.locator("address")).toContainText("4. Proleterske bb, Budva");
  await expect(footer).toContainText(/© VEZDOM, \d{4}/);
  for (const name of ["WhatsApp", "Telegram", "Instagram"]) {
    await expect(footer.getByRole("button", { name })).toBeDisabled();
  }
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const name of ["English", "Crnogorski", "Русский"]) {
      const choice = footer.getByRole("link", { name, exact: true });
      await choice.click();
      await expect(choice).toHaveAttribute("aria-current", "page");
      expect(await footer.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
        true,
      );
    }
  }
});

test("cookie preferences can be closed, saved and revoked without leaving the page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/montenegro/ru/partners");
  const open = page.getByRole("button", { name: "Настройки cookie" });
  const modal = page.getByRole("dialog", { name: "Настройки cookie" });
  const analytics = modal.getByRole("checkbox");
  await open.click();
  await expect(analytics).not.toBeChecked();
  await analytics.check();
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await open.click();
  await expect(analytics).not.toBeChecked();
  await analytics.check();
  await modal.getByRole("button", { name: "Сохранить выбор" }).click();
  await expect(open).toBeFocused();
  await page.reload();
  await open.click();
  await expect(analytics).toBeChecked();
  await modal.getByRole("button", { name: "Только необходимые" }).click();
  await open.click();
  await expect(analytics).not.toBeChecked();
  await modal.getByRole("button", { name: "Закрыть" }).click();
  await expect(page).toHaveURL("/montenegro/ru/partners");
});

test("desktop headings are evenly spaced with contacts at the right", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/montenegro/ru");
  const headings = page.getByRole("contentinfo").getByRole("heading", { level: 2 });
  await expect(headings).toHaveText(["Навигация", "Информация", "Язык", "Контакты"]);
  const positions = await headings.evaluateAll((nodes) =>
    nodes.map((node) => node.getBoundingClientRect().left),
  );
  const gaps = positions.slice(1).map((x, index) => x - positions[index]!);
  expect(Math.min(...gaps)).toBeGreaterThan(0);
  expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(1);
});
