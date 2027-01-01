import { expect, test, type Page } from "@playwright/test";

const home = "/serbia/ru";
const address = "new.client@example.com";
const changeSignIn = "Изменить способ входа";

async function confirmEmail(page: Page, email = address) {
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Email", { exact: true }).fill(email);
  await dialog.getByRole("button", { name: "Продолжить с Email" }).click();
  const code = dialog.getByLabel("Код из письма");
  await code.fill("123456");
  await code.press("Enter");
}

test("direct registration and an unknown email offer the same optional provider switch", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto(home);
  const header = page.getByRole("banner");
  const dialog = page.getByRole("dialog");
  const option = dialog.getByRole("switch", {
    name: "Зарегистрироваться как исполнитель",
    exact: true,
  });

  async function appearance() {
    await expect(option).not.toBeChecked();
    await expect(option).toHaveAccessibleDescription(
      "После регистрации мы предложим вам заполнить профиль исполнителя.",
    );
    await page.evaluate(() => document.fonts.ready);
    await expect(dialog).toBeInViewport();
    expect(await dialog.evaluate((node) => node.scrollHeight <= node.clientHeight)).toBe(true);
    const dimensions = await option.evaluate((node) => {
      const style = getComputedStyle(node);
      return [style.width, style.height, style.borderRadius, style.backgroundColor];
    });
    await dialog.getByText("Зарегистрироваться как исполнитель", { exact: true }).click();
    await expect(option).toBeChecked();
    return dimensions;
  }

  await header.getByRole("button", { name: "Регистрация" }).click();
  const direct = await appearance();
  await page.keyboard.press("Escape");
  await header.getByRole("button", { name: "Войти", exact: true }).click();
  await confirmEmail(page);
  expect(await appearance()).toEqual(direct);
  await expect(dialog.getByRole("checkbox")).not.toBeChecked();
});

test("both registration paths keep the agreement links together and match the introductory text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(home);
  const header = page.getByRole("banner");
  const dialog = page.getByRole("dialog");
  for (const direct of [true, false]) {
    await header
      .getByRole("button", { name: direct ? "Регистрация" : "Войти", exact: true })
      .click();
    if (!direct) await confirmEmail(page);
    const intro = dialog.getByText(direct ? /^Если аккаунт уже есть/ : /^Этот адрес ещё/);
    const lead = dialog.getByText("Я прочитал(а) и принимаю", { exact: true });
    const terms = dialog.getByRole("link", { name: "условия использования" });
    const policy = dialog.getByRole("link", { name: "политику конфиденциальности" });
    await expect(lead).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const typography = await intro.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        "font-family": style.fontFamily,
        "font-size": style.fontSize,
        "font-weight": style.fontWeight,
        "line-height": style.lineHeight,
        color: style.color,
      };
    });
    for (const part of [lead, terms, policy]) {
      for (const [property, value] of Object.entries(typography)) {
        await expect(part).toHaveCSS(property, value);
      }
    }
    const [label, first, second] = await Promise.all(
      [lead, terms, policy].map((part) => part.boundingBox()),
    );
    if (!label || !first || !second) throw new Error("Missing agreement text");
    expect(first.y).toBeGreaterThan(label.y + label.height);
    expect(second.y).toBeCloseTo(first.y);
    await page.keyboard.press("Escape");
  }
});

test("a verified address needs explicit registration, cancelling creates nothing and the request destination survives", async ({
  page,
}) => {
  await page.goto(home);
  const header = page.getByRole("banner");
  const start = header.getByRole("button", { name: "Оформить заявку" });
  const dialog = page.getByRole("dialog");
  const register = dialog.getByRole("button", { name: "Зарегистрироваться", exact: true });
  for (const cancel of [true, false]) {
    await start.click();
    await confirmEmail(page);
    await expect(dialog).toHaveAccessibleName("Аккаунт не найден");
    await expect(dialog.getByRole("status")).toBeFocused();
    const invitation = dialog.getByRole("status");
    await expect(invitation.locator('[data-selection="value"]')).toHaveText(address);
    await expect(invitation).toContainText("без повторного ввода кода");
    await expect(dialog).not.toContainText("Если аккаунт уже есть");
    const option = dialog.getByRole("switch", { name: "Зарегистрироваться как исполнитель" });
    await expect(option).not.toBeChecked();
    await expect(option).toHaveAccessibleDescription(/Сначала откроется форма заявки/);
    await expect(dialog.getByRole("checkbox")).toHaveCount(1);
    await expect(dialog.locator("input:not([type=checkbox])")).toHaveCount(0);
    await expect(page).toHaveURL(home);
    const acceptance = dialog.getByRole("checkbox", {
      name: "Я прочитал(а) и принимаю условия использования",
    });
    await expect(acceptance).not.toBeChecked();
    await expect(register).toBeDisabled();
    await acceptance.check();
    await expect(register).toBeEnabled();
    if (cancel) {
      await page.keyboard.press("Escape");
      await expect(header.getByRole("button", { name: "Войти", exact: true })).toBeVisible();
    } else await register.click();
  }
  await expect(page).toHaveURL(home + "/account/request");
  await header.getByRole("button", { name: "Выйти" }).click();
  await header.getByRole("button", { name: "Войти", exact: true }).click();
  await confirmEmail(page, address.toUpperCase());
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(home);
});

test("the agreement links preserve the registration choice and never toggle acceptance", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(home + "/partners");
  await page.locator("header").getByRole("button", { name: "Стать исполнителем" }).click();
  const dialog = page.getByRole("dialog");
  await confirmEmail(page);
  const provider = dialog.getByRole("switch", {
    name: "Зарегистрироваться как исполнитель",
    exact: true,
  });
  const terms = dialog.getByRole("checkbox", {
    name: "Я прочитал(а) и принимаю условия использования",
  });
  const register = dialog.getByRole("button", { name: "Зарегистрироваться", exact: true });
  await expect(provider).toBeChecked();
  await expect(provider).toHaveAccessibleDescription(
    "После регистрации мы предложим вам заполнить профиль исполнителя.",
  );
  await expect(terms).not.toBeChecked();
  await expect(register).toBeDisabled();
  const bounds = await dialog.boundingBox();
  await provider.press("Space");
  await expect(provider).not.toBeChecked();
  await page.keyboard.press("Tab");
  await expect(terms).toBeFocused();
  for (const [name, path] of [
    ["условия использования", "terms"],
    ["политику конфиденциальности", "privacy"],
  ] as const) {
    const link = dialog.getByRole("link", { name });
    await expect(link).toHaveCSS("text-decoration-line", "underline");
    const opened = page.waitForEvent("popup");
    await link.click();
    const tab = await opened;
    await expect(tab).toHaveURL(home + "/provider/" + path);
    await tab.close();
    await expect(terms).not.toBeChecked();
    await expect(provider).not.toBeChecked();
    await expect(register).toBeDisabled();
  }
  await dialog.getByText("Я прочитал(а) и принимаю", { exact: true }).click();
  await expect(terms).toBeChecked();
  await expect(register).toBeEnabled();
  expect(await dialog.boundingBox()).toEqual(bounds);
  await terms.press("Space");
  await expect(register).toBeDisabled();
});

test("switching from login to registration keeps the email and destination in the same dialog", async ({
  page,
}) => {
  await page.goto(home + "/partners");
  await page.locator("header").getByRole("button", { name: "Стать исполнителем" }).click();
  const dialog = page.getByRole("dialog");
  const original = await dialog.elementHandle();
  const email = dialog.getByLabel("Email", { exact: true });
  await email.fill(address);
  const toggle = dialog.getByRole("button", { name: "Зарегистрироваться", exact: true });
  await toggle.click();
  await expect(dialog).toHaveAccessibleName("Регистрация");
  await expect(email).toHaveValue(address);
  await expect(
    dialog.getByRole("switch", { name: "Зарегистрироваться как исполнитель" }),
  ).toBeChecked();
  await expect(dialog).toContainText("Если аккаунт уже есть, вы просто войдёте");
  await expect(dialog.getByRole("button", { name: "Войти", exact: true })).toHaveCount(0);
  expect(await original.evaluate((node) => node.isConnected)).toBe(true);
  await dialog
    .getByRole("checkbox", { name: "Я прочитал(а) и принимаю условия использования" })
    .check();
  await dialog.getByRole("button", { name: "Продолжить с Email" }).click();
  await dialog.getByLabel("Код из письма").fill("123456");
  await expect(dialog).toHaveAccessibleName("Регистрация");
  expect(await original.evaluate((node) => node.isConnected)).toBe(true);
  await expect(dialog.getByRole("checkbox")).toHaveCount(0);
  await toggle.click();
  await expect(page).toHaveURL(home + "/provider/profile");
  await expect(dialog).toHaveCount(0);
});

test("registration after a missing identity retains the provider action and selected role", async ({
  page,
}) => {
  await page.goto(home + "/partners");
  await page.locator("header").getByRole("button", { name: "Стать исполнителем" }).click();
  const dialog = page.getByRole("dialog");
  await confirmEmail(page);
  await expect(dialog).toHaveAccessibleName("Аккаунт не найден");
  await expect(
    dialog.getByRole("switch", { name: "Зарегистрироваться как исполнитель" }),
  ).toBeChecked();
  await dialog
    .getByRole("checkbox", { name: "Я прочитал(а) и принимаю условия использования" })
    .check();
  await dialog.getByRole("button", { name: "Зарегистрироваться", exact: true }).click();
  await expect(page).toHaveURL(home + "/provider/profile");
});

test("direct registration requires consent once, retaining it and the role while editing email", async ({
  page,
}) => {
  await page.goto(home);
  const dialog = page.getByRole("dialog");
  await page.getByRole("banner").getByRole("button", { name: "Регистрация" }).click();
  const role = dialog.getByRole("switch", { name: "Зарегистрироваться как исполнитель" });
  const terms = dialog.getByRole("checkbox", {
    name: "Я прочитал(а) и принимаю условия использования",
  });
  await role.check();
  const send = dialog.getByRole("button", { name: "Продолжить с Email" });
  const telegram = dialog.getByRole("button", { name: "Продолжить с Telegram" });
  const email = dialog.getByLabel("Email", { exact: true });
  await email.fill(address);
  await expect(terms).not.toBeChecked();
  await expect(send).toBeDisabled();
  await expect(telegram).toBeDisabled();
  await email.press("Enter");
  await expect(email).toBeVisible();
  await terms.check();
  await expect(telegram).toBeEnabled();
  await send.click();
  await expect(dialog.getByRole("link")).toHaveCount(0);
  await dialog.getByRole("button", { name: "Изменить email" }).click();
  await expect(role).toBeChecked();
  await expect(terms).toBeChecked();
  await terms.uncheck();
  await expect(send).toBeDisabled();
  await expect(telegram).toBeDisabled();
  await terms.check();
  await confirmEmail(page, "another@example.com");
  await expect(page).toHaveURL(home + "/provider/profile");
  await expect(dialog).toHaveCount(0);
});

test("editing a verified contact abandons registration and its optional role", async ({ page }) => {
  await page.goto(home);
  const header = page.getByRole("banner");
  await header.getByRole("button", { name: "Войти", exact: true }).click();
  const dialog = page.getByRole("dialog");
  const initialWidth = await dialog.evaluate((node) => node.getBoundingClientRect().width);
  await confirmEmail(page);
  const invitation = dialog.getByRole("status").locator("p");
  await expect(invitation).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(await dialog.evaluate((node) => node.getBoundingClientRect().width)).toBe(initialWidth);
  const lines = await invitation.evaluate((node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return Array.from(range.getClientRects()).filter((rect) => rect.width > 0).length;
  });
  expect(lines).toBe(2);
  await expect(invitation).toHaveCSS("white-space", "pre-line");
  await dialog.getByRole("switch", { name: "Зарегистрироваться как исполнитель" }).check();
  await dialog.getByRole("button", { name: changeSignIn, exact: true }).click();
  await expect(dialog.getByLabel("Email", { exact: true })).toHaveValue(address);
  await confirmEmail(page, "harry@example.com");
  await expect(header.getByRole("link", { name: "Личный кабинет" })).toBeVisible();
  await expect(header).toContainText("Harry Potter");
  await expect(page).toHaveURL(home);
});

test("a new Telegram identity is registered only on confirmation, then signs in normally", async ({
  page,
}) => {
  await page.goto(home + "/dev/mocks");
  await page.getByRole("button", { name: "Сценарии" }).click();
  await page.getByLabel("Сценарий входа").selectOption({ label: "Telegram · нет аккаунта VEZDOM" });
  await page.getByRole("button", { name: "Готово" }).click();
  const header = page.getByRole("banner");
  const dialog = page.getByRole("dialog");
  const login = async () => {
    await header.getByRole("button", { name: "Войти", exact: true }).click();
    await dialog.getByRole("button", { name: "Продолжить с Telegram" }).click();
  };
  await login();
  await expect(dialog).toHaveAccessibleName("Аккаунт не найден");
  const invitation = dialog.getByRole("status");
  await expect(invitation.locator('[data-selection="value"]')).toHaveText("Severus Snape");
  await expect(invitation).toContainText("без повторного подтверждения.");
  await dialog.getByRole("button", { name: changeSignIn, exact: true }).click();
  await expect(dialog).toHaveAccessibleName("Вход");
  await expect(dialog.getByRole("link")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await header.getByRole("button", { name: "Регистрация" }).click();
  await dialog.getByRole("switch").check();
  await dialog.getByRole("checkbox").check();
  await page.keyboard.press("Escape");
  await login();
  await expect(dialog).toContainText("Severus Snape");
  await expect(dialog.getByRole("checkbox")).not.toBeChecked();
  await dialog
    .getByRole("checkbox", { name: "Я прочитал(а) и принимаю условия использования" })
    .check();
  await dialog.getByRole("button", { name: "Зарегистрироваться", exact: true }).click();
  await expect(header).toContainText("Severus Snape");
  await header.getByRole("button", { name: "Выйти" }).click();
  await login();
  await expect(dialog).toHaveCount(0);
  await expect(header).toContainText("Severus Snape");
});

test("direct Telegram registration creates a new account without an extra confirmation", async ({
  page,
}) => {
  await page.goto(home + "/dev/mocks");
  await page.getByRole("button", { name: "Сценарии" }).click();
  await page.getByLabel("Сценарий входа").selectOption("newTelegram");
  await page.getByRole("button", { name: "Готово" }).click();
  const header = page.getByRole("banner");
  const dialog = page.getByRole("dialog");
  const open = header.getByRole("button", { name: "Регистрация" });
  await open.click();
  await dialog.getByRole("checkbox").check();
  await page.keyboard.press("Escape");
  await open.click();
  await expect(dialog.getByRole("checkbox")).not.toBeChecked();
  await dialog.getByRole("checkbox").check();
  await dialog.getByRole("button", { name: "Продолжить с Telegram" }).click();
  await expect(header).toContainText("Severus Snape");
  await expect(dialog).toHaveCount(0);
});

test("the other Telegram account can be unregistered or already linked without replacing the active session on cancel", async ({
  page,
}) => {
  await page.goto(home + "/dev/mocks");
  const header = page.getByRole("banner");
  const dialog = page.getByRole("dialog");
  const scenarios = page.getByRole("button", { name: "Сценарии" });
  const preset = dialog.getByLabel("Другой аккаунт Telegram");
  const done = dialog.getByRole("button", { name: "Готово" });
  const picker = header.getByRole("button", { name: /Сменить аккаунт/ });
  const other = dialog.getByRole("button", { name: "Войти в другой аккаунт" });
  await scenarios.click();
  await dialog.getByLabel("Текущая сессия").selectOption("provider");
  await expect(preset.locator("option")).toHaveText(["Нет аккаунта VEZDOM", "Есть аккаунт VEZDOM"]);
  await expect(preset).toHaveValue("unregistered");
  await done.click();
  await picker.click();
  await other.click();
  await expect(dialog).toHaveAccessibleName("Аккаунт не найден");
  await expect(dialog.getByRole("checkbox")).not.toBeChecked();
  await dialog.getByRole("button", { name: "Выбрать другой аккаунт" }).click();
  await expect(dialog.getByRole("button", { name: /Albus Dumbledore Текущий/ })).toBeDisabled();
  await expect(dialog).not.toContainText("Severus Snape");
  await page.keyboard.press("Escape");
  await scenarios.click();
  await preset.selectOption("registered");
  await done.click();
  await expect(picker).toContainText("Albus Dumbledore");
  await picker.click();
  await other.click();
  await expect(dialog).toHaveCount(0);
  await expect(picker).toContainText("Severus Snape");
  await expect(page).toHaveURL(home);
});

for (const method of ["telegram", "email"]) {
  test(
    "registration signs an existing " + method + " user in without another prompt",
    async ({ page }) => {
      await page.goto(home);
      const header = page.getByRole("banner");
      await header.getByRole("button", { name: "Регистрация" }).click();
      const dialog = page.getByRole("dialog");
      const notice = dialog.getByText("Если аккаунт уже есть, вы просто войдёте", { exact: true });
      await expect(notice).toBeVisible();
      await expect(notice.locator("a,button")).toHaveCount(0);
      await dialog.getByRole("checkbox").check();
      if (method === "telegram")
        await dialog.getByRole("button", { name: "Продолжить с Telegram" }).click();
      else await confirmEmail(page, "harry@example.com");
      await expect(header).toContainText("Harry Potter");
      await expect(dialog).toHaveCount(0);
      await expect(page).toHaveURL(home);
    },
  );
}
