import { expect, test } from "@playwright/test";

const showcase = "/serbia/ru/partners";
const profile = "/serbia/ru/provider/profile";
const join = "Стать исполнителем";
const telegram = "Продолжить с Telegram";

for (const trigger of ["header", "#join"]) {
  test(`${trigger} opens sign-in for a guest and adds the role after verification`, async ({
    page,
  }) => {
    await page.goto(showcase);
    await page.locator(trigger).getByRole("button", { name: join }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toHaveAccessibleName("Вход");
    await expect(page).toHaveURL(showcase);
    await dialog.getByRole("button", { name: telegram }).click();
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
  await expect(page).toHaveURL(profile);
  await expect(
    page.locator("footer").getByRole("link", { name: "Кабинет исполнителя" }),
  ).toHaveAttribute("href", profile);
});
