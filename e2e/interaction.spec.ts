import { expect, test, type Locator, type Page } from "@playwright/test";
import { UI_TEXT_SELECTION_ENABLED } from "../src/shared/config/tuning/controls";

async function selectText(page: Page, target: Locator) {
  await target.evaluate((element) =>
    element.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  const { x, y, end, bottom } = await target.evaluate((element) => {
    window.getSelection()?.removeAllRanges();
    const range = document.createRange();
    range.selectNodeContents(element);
    const lines = range.getClientRects();
    const first = lines[0]!;
    const last = lines[lines.length - 1]!;
    return {
      x: first.left + 1,
      y: first.top + first.height / 2,
      end: last.right - 1,
      bottom: last.top + last.height / 2,
    };
  });
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(end, bottom, { steps: 10 });
  await page.mouse.up();
  return page.evaluate(() => window.getSelection()?.toString());
}

test("the selection switch changes service captions without blocking code fields or email", async ({
  page,
}) => {
  await page.goto("/montenegro/ru");
  await page.getByRole("banner").getByRole("button", { name: "Регистрация" }).click();
  const dialog = page.getByRole("dialog");
  const title = dialog.getByRole("heading");
  await expect(title).toBeVisible();
  await dialog.getByRole("checkbox").check();
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.locator("html").evaluate((el) => el.hasAttribute("data-lock-ui-selection")),
  ).toBe(!UI_TEXT_SELECTION_ENABLED);
  for (const locked of [true, false]) {
    await page.evaluate(
      (value) => document.documentElement.toggleAttribute("data-lock-ui-selection", value),
      locked,
    );
    await expect(title).toHaveCSS("cursor", locked ? "default" : "auto");
    expect(await selectText(page, title)).toBe(locked ? "" : "Регистрация");
    await expect(dialog.getByRole("switch")).toHaveCSS("cursor", "pointer");
    await expect(dialog.getByLabel("Email", { exact: true })).toHaveCSS("cursor", "text");
    await dialog.getByRole("button", { name: "Продолжить с Email" }).click();
    const address = dialog.getByText("harry@example.com");
    await expect(address).toHaveCSS("cursor", "text");
    const besideAddress = await address.evaluate((element) => {
      const text = document.createRange();
      text.selectNodeContents(element);
      const { right, top, height } = text.getBoundingClientRect();
      const beside = document.elementFromPoint(right + 4, top + height / 2);
      return beside && getComputedStyle(beside).cursor;
    });
    expect(besideAddress).toBe(locked ? "default" : "auto");
    expect(await selectText(page, address)).toBe("harry@example.com");
    const code = dialog.getByLabel("Код из письма");
    await expect(code).toHaveCSS("cursor", "text");
    const timer = dialog.getByRole("timer");
    await expect(timer).toHaveCSS("cursor", "default");
    await expect(timer).toHaveCSS("user-select", "none");
    await dialog.getByRole("button", { name: "Изменить email" }).click();
  }
});

test("selecting useful text keeps the page open and ordinary clicks still navigate", async ({
  page,
}) => {
  await page.goto("/montenegro/ru");
  const card = page.locator('#services a[href$="/home-repair"]');
  await expect(card).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("main h1")).toHaveCSS(
    "cursor",
    UI_TEXT_SELECTION_ENABLED ? "auto" : "default",
  );
  await expect(page.locator("summary").first()).toHaveCSS("cursor", "pointer");
  await expect(card).toHaveCSS("cursor", "pointer");
  const description = card.locator("span[id]");
  expect(await selectText(page, description)).toMatch(/Сантехника/);
  await expect(page).toHaveURL("/montenegro/ru");
  await card.click();
  await expect(page).toHaveURL("/montenegro/ru/services/home-repair");
  await page.goto("/montenegro/ru/terms");
  const policy = page.locator('main a[href$="/privacy"]');
  await expect(policy).toHaveCSS("user-select", "text");
  await page.evaluate(() => document.fonts.ready);
  expect(
    await selectText(page, page.locator("article p").filter({ has: page.getByRole("link") })),
  ).toMatch(/конфиденциальности/);
  await expect(page).toHaveURL("/montenegro/ru/terms");
  await policy.press("Enter");
  await expect(page).toHaveURL("/montenegro/ru/privacy");
  for (const link of ["mailto:", "tel:"]) {
    const contact = page.locator(`footer a[href^="${link}"]`);
    await expect(contact).toHaveCSS("cursor", "pointer");
    await expect(contact).toHaveCSS("user-select", "text");
    await expect(contact).toHaveAttribute("draggable", "false");
  }
});

test("page copy is selectable while headings and bold captions use the shared switch", async ({
  page,
}) => {
  await page.goto("/montenegro/ru");
  const faq = page.locator("#questions");
  const prompt = faq.getByText("Если вы не нашли нужную информацию", { exact: false });
  await expect(prompt).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const paragraph of [
    page.getByText("Нужен мастер, квартира", { exact: false }),
    page.getByText(/^Выберите категорию услуги, укажите город/),
    prompt,
  ]) {
    await expect(paragraph).toHaveCSS("cursor", "auto");
    expect(await selectText(page, paragraph)).toBeTruthy();
  }
  const support = faq.getByRole("link", { name: "Связаться с поддержкой" });
  await expect(support).toHaveCSS("cursor", "pointer");
  await faq.locator("summary").first().click();
  const answer = faq.locator("details[open] > div");
  await expect(answer).toHaveCSS("cursor", "auto");
  expect(await selectText(page, answer)).toBeTruthy();
  await page.goto("/montenegro/ru/about");
  await expect(page.locator("article strong")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const caption of [page.locator("article h2"), page.locator("article strong")]) {
    await expect(caption).toHaveCSS("cursor", UI_TEXT_SELECTION_ENABLED ? "auto" : "default");
    expect(Boolean(await selectText(page, caption))).toBe(UI_TEXT_SELECTION_ENABLED);
  }
  expect(await selectText(page, page.locator("article p").nth(1))).toBeTruthy();
});

test("controls use consistent cursors when disabled, loading or enabled", async ({ page }) => {
  await page.goto("/montenegro/ru/dev/ui");
  const main = page.getByRole("main");
  const text = main.getByLabel("Имя", { exact: true });
  const select = main.locator("select").first();
  const area = main.locator("textarea").first();
  await expect(text).toHaveCSS("cursor", "text");
  await expect(area).toHaveCSS("cursor", "text");
  await expect(select).toHaveCSS("cursor", "pointer");
  await expect(main.getByRole("radio").first()).toHaveCSS("cursor", "pointer");
  await expect(main.locator('button[aria-busy="true"]').first()).toHaveCSS("cursor", "default");
  await expect(main.locator('a[aria-disabled="true"]').first()).toHaveCSS("cursor", "default");
  await main.getByRole("button", { name: "Отключить поля" }).click();
  for (const field of [text, select, area]) {
    await expect(field).toBeDisabled();
    await expect(field).toHaveCSS("cursor", "default");
  }
});
