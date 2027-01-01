import { expect, test, type Page } from "@playwright/test";
import { apiEndpoints } from "../src/shared/config/runtime/api";

const showcase = "/serbia/ru/partners";
const profile = "/serbia/ru/provider/profile";
const join = "Стать исполнителем";
const telegram = "Продолжить с Telegram";
const register = "Зарегистрироваться как исполнитель";

async function confirmJoin(page: Page) {
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAccessibleName(join);
  await expect(dialog).toContainText("Harry Potter");
  await expect(page).toHaveURL(showcase);
  await expect(page.locator("footer a[href$='/ru/provider/profile']")).toHaveCount(0);
  await dialog.getByRole("button", { name: register }).click();
}

for (const trigger of ["header", "#join"]) {
  test(`${trigger} separates guest sign-in from provider confirmation`, async ({ page }) => {
    await page.goto(showcase);
    await page.locator(trigger).getByRole("button", { name: join }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toHaveAccessibleName("Вход");
    await expect(page).toHaveURL(showcase);
    await dialog.getByRole("button", { name: telegram }).click();
    await confirmJoin(page);
    await expect(page).toHaveURL(profile);
    await expect(page.locator("main > h1")).toHaveText("Профиль исполнителя");
    await expect(
      page.locator("footer").getByRole("link", { name: "Кабинет исполнителя" }),
    ).toHaveAttribute("href", profile);
  });

  test(`${trigger} upgrades a signed-in customer in place`, async ({ page }) => {
    await page.goto(showcase);
    const header = page.getByRole("banner");
    await header.getByRole("button", { name: "Войти", exact: true }).click();
    await page.getByRole("button", { name: telegram }).click();
    await expect(header.getByText("Harry Potter")).toBeVisible();
    await page.locator(trigger).getByRole("button", { name: join }).click();
    await confirmJoin(page);
    await expect(page).toHaveURL(profile);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(
      header.getByRole("button", { name: /Сменить аккаунт · Harry Potter/ }),
    ).toBeVisible();
    await page.goBack();
    await expect(header.getByRole("button", { name: join })).toHaveCount(0);
    await expect(page.locator("#join a")).toHaveAttribute("href", profile);
  });
}

test("the editor shares its cabinet header and submits the profile for review", async ({
  page,
}) => {
  await page.goto(showcase);
  const header = page.getByRole("banner");
  await header.getByRole("button", { name: join }).click();
  await page.getByRole("button", { name: telegram }).click();
  await confirmJoin(page);
  await expect(page).toHaveURL(profile);
  const status = header.getByRole("status");
  const home = header.getByRole("link", { name: "На главную" });
  const edit = header.getByRole("link", { name: "Редактировать профиль" });
  await expect(status).toHaveText("Профиль: Не заполнен");
  await status.getByRole("button", { name: "Не заполнен" }).click();
  const help = page.getByRole("dialog", { name: "Профиль" });
  await expect(
    help.getByRole("definition").filter({ hasText: "Вы уже зарегистрированы как исполнитель" }),
  ).toContainText("отправить его на проверку");
  await page.keyboard.press("Escape");
  await expect(help).toHaveCount(0);
  await expect(home).toHaveAttribute("href", showcase);
  await expect(edit).toHaveAttribute("href", profile);
  await edit.click();
  await home.click();
  await header.getByRole("button", { name: "Личный кабинет" }).click();
  await header.getByRole("link", { name: "Кабинет исполнителя" }).click();
  await expect(page).toHaveURL(profile);
  await page.getByRole("button", { name: "Отправить на проверку" }).click();
  const cabinet = "/serbia/ru/provider";
  await expect(page).toHaveURL(cabinet);
  await expect(status).toHaveText("Профиль: На проверке");
  await expect(home).toHaveAttribute("href", showcase);
  await expect(
    page.locator("footer").getByRole("link", { name: "Кабинет исполнителя" }),
  ).toHaveAttribute("href", cabinet);
  await edit.click();
  await expect(page).toHaveURL(profile);
  await expect(status).toHaveText("Профиль: На проверке");
});

test("login and logout keep the questions in place below the provider offer", async ({ page }) => {
  await page.goto(showcase);
  const header = page.getByRole("banner");
  const prompt = page.locator("#join");
  const login = prompt.getByRole("button", { name: "войдите" });
  await expect(login).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const dimensions = async () => {
    const sizes = [];
    for (const width of [320, 768, 900, 1366]) {
      await page.setViewportSize({ width, height: 800 });
      sizes.push(
        await prompt.evaluate((node) => {
          const box = node.getBoundingClientRect();
          return [
            box.height,
            document.getElementById("questions")!.getBoundingClientRect().top - box.top,
          ];
        }),
      );
    }
    return sizes;
  };
  const before = await dimensions();
  await header.getByRole("button", { name: "Войти", exact: true }).click();
  await page.getByRole("button", { name: telegram }).click();
  await expect(header.getByText("Harry Potter")).toBeVisible();
  await expect(login).toHaveCount(0);
  expect(await dimensions()).toEqual(before);
  await header.getByRole("button", { name: "Выйти" }).click();
  await expect(login).toBeVisible();
  expect(await dimensions()).toEqual(before);
});

test("registration from the provider prompt preselects the role and honors the final choice", async ({
  page,
}) => {
  await page.goto(showcase);
  const prompt = page.locator("#join");
  const dialog = page.getByRole("dialog");
  await prompt.getByRole("button", { name: "зарегистрируйтесь" }).click();
  await dialog.getByRole("switch").uncheck();
  await dialog.getByRole("checkbox").check();
  await dialog.getByRole("button", { name: telegram }).click();
  await expect(prompt.getByRole("button", { name: "зарегистрируйтесь" })).toHaveCount(0);
  await expect(page).toHaveURL(showcase);
  await page.getByRole("banner").getByRole("button", { name: "Выйти" }).click();
  await prompt.getByRole("button", { name: "зарегистрируйтесь" }).click();
  await expect(dialog.getByRole("switch")).toBeChecked();
  await dialog.getByRole("checkbox").check();
  await dialog.getByRole("button", { name: telegram }).click();
  await expect(page).toHaveURL(profile);
});

test("the join prompt carries intent through email verification and clears it on dismissal", async ({
  page,
}) => {
  await page.goto(showcase);
  const prompt = page.locator("#join");
  const dialog = page.getByRole("dialog");
  await prompt.getByRole("button", { name: "зарегистрируйтесь" }).click();
  await expect(dialog.getByRole("switch")).toBeChecked();
  await page.keyboard.press("Escape");
  await page.getByRole("banner").getByRole("button", { name: "Регистрация" }).click();
  await expect(dialog.getByRole("switch")).not.toBeChecked();
  await page.keyboard.press("Escape");
  await prompt.getByRole("button", { name: "войдите" }).click();
  await dialog.getByRole("button", { name: "Продолжить с Email" }).click();
  const code = dialog.getByLabel("Код из письма");
  await code.fill("000000");
  await code.press("Enter");
  await expect(dialog.getByRole("alert")).toBeVisible();
  await expect(page).toHaveURL(showcase);
  await code.fill("123456");
  await code.press("Enter");
  await confirmJoin(page);
  await expect(page).toHaveURL(profile);
  await expect(
    page.locator("footer").getByRole("link", { name: "Кабинет исполнителя" }),
  ).toHaveAttribute("href", profile);
});

test("dismissing a join after login preserves the customer and never posts a role change", async ({
  page,
}) => {
  await page.goto(showcase);
  await page.evaluate((endpoint) => {
    const original = window.fetch;
    window.fetch = (input, init) => {
      if (String(input).startsWith(endpoint)) document.body.dataset.joinAttempt = "true";
      return original(input, init);
    };
  }, apiEndpoints.becomeProvider);
  const dialog = page.getByRole("dialog");
  const header = page.getByRole("banner");
  await header.getByRole("button", { name: join }).click();
  await dialog.getByRole("button", { name: telegram }).click();
  await dialog.getByRole("button", { name: "Отмена" }).click();
  await expect(header.getByText("Harry Potter")).toBeVisible();
  for (const trigger of ["#join", "header"]) {
    const button = page.locator(trigger).getByRole("button", { name: join });
    await button.click();
    await expect(dialog).toHaveAccessibleName(join);
    if (trigger === "#join") await dialog.getByRole("button", { name: "Закрыть" }).click();
    else await page.keyboard.press("Escape");
    await expect(button).toBeFocused();
  }
  await expect(page.locator("body")).not.toHaveAttribute("data-join-attempt", "true");
  await expect(header.getByRole("link", { name: "Личный кабинет" })).toBeVisible();
  await expect(page).toHaveURL(showcase);
});
