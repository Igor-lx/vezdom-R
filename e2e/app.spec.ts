import { brand, glossary } from "../src/shared/i18n/glossary";
import { SHOW_PAGE_COUNTRY } from "../src/shared/config/tuning/layout";
import { BUTTON_PRESS_ENABLED } from "../src/shared/config/tuning/controls";
import { test, expect } from "@playwright/test";
import { chooseSection, sectionMenu } from "./section";

test("the app opens the home page directly with no development UI", async ({ page }) => {
  const tools: string[] = [];
  page.on("request", (r) => {
    if (new URL(r.url()).pathname.includes("/src/dev/") && !r.url().includes("/src/dev/routes.ts"))
      tools.push(r.url());
  });
  await page.goto("/?from=start#top");
  await expect(page).toHaveURL(/\/montenegro\/ru\?from=start#top$/);
  await expect(page.locator("main h1")).toHaveText(glossary.terms["hero.title"].ru);
  const layout = await page.locator("main").evaluate((main) => {
    const header = document.querySelector("header")!.getBoundingClientRect();
    const footer = document.querySelector("footer")!.getBoundingClientRect();
    const { top, bottom } = main.getBoundingClientRect();
    return { gap: top - header.bottom, footerGap: footer.top - bottom };
  });
  if (!SHOW_PAGE_COUNTRY) expect(layout.gap).toBe(0);
  expect(layout.footerGap).toBe(0);
  await expect(page).toHaveTitle("Заказчикам · VEZDOM");
  await expect(page.getByRole("navigation", { name: "Разработка" })).toHaveCount(0);
  await expect(page.getByText("Сценарии")).toHaveCount(0);
  await page.goto("/montenegro/ru/sign-in");
  await expect(page).toHaveURL(/\/montenegro\/ru\/sign-in$/);
  await expect(page.locator("h1")).toHaveText("Вход");
  await page.getByRole("banner").getByRole("link", { name: "VEZDOM", exact: true }).click();
  await expect(page.locator("h1")).toHaveText(glossary.terms["hero.title"].ru);
  expect(tools).toEqual([]);
});

test("the first page preloads each required font once for its language and city examples", async ({
  page,
}) => {
  // The Resource Timing buffer can fill up with Vite modules before the last font finishes.
  const requests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.endsWith(".woff2")) requests.push(request.url());
  });
  for (const [market, count] of [
    ["montenegro/ru", 3],
    ["montenegro/en", 4],
    ["montenegro/me", 4],
    ["serbia/en", 3],
  ] as const) {
    requests.length = 0;
    await page.goto("/" + market);
    await expect(page.locator("main h1")).toBeVisible();
    const preloads = await page.evaluate(async () => {
      await document.fonts.ready;
      const links = document.querySelectorAll<HTMLLinkElement>('link[rel="preload"][as="font"]');
      return Array.from(links, (link) => link.href).sort();
    });
    expect(preloads).toHaveLength(count);
    expect(new Set(requests).size).toBe(requests.length);
    expect(requests.sort()).toEqual(preloads);
  }
});

const accessModule = /\/DemoAccessForm\/DemoAccessForm\.tsx(?:\?|$)/;

test("the first access dialog waits for its whole form before opening", async ({
  page,
  context,
}) => {
  let release!: VoidFunction;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await context.route(accessModule, async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto("/montenegro/ru");
  const request = context.waitForEvent("request", (req) => accessModule.test(req.url()));
  const trigger = page.getByRole("button", { name: "Войти", exact: true });
  const dialog = page.getByRole("dialog");
  try {
    await trigger.click();
    await request;
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  } finally {
    release();
  }
  await expect(dialog.getByLabel("Email")).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Продолжить с Email", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("clicking menu padding keeps focus in the dropdown until Escape", async ({ page }) => {
  await page.goto("/montenegro/ru");
  const trigger = page.getByRole("button", { name: "Страна Черногория" });
  await trigger.click();
  const options = page.getByRole("banner").getByRole("link", { name: "Сербия" }).locator("..");
  await options.click({ position: { x: 12, y: 3 } });
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("the request prompt opens the shared dialogs and follows the session", async ({ page }) => {
  const url = "/montenegro/ru#request";
  await page.goto(url);
  const request = page.getByRole("region", { name: "Оформить заявку" });
  const login = request.getByRole("button", { name: "войдите" });
  const register = request.getByRole("button", { name: "зарегистрируйтесь" });
  const dialog = page.getByRole("dialog");
  await register.click();
  await expect(dialog).toHaveAccessibleName("Регистрация");
  await expect(dialog.getByRole("switch")).not.toBeChecked();
  await page.keyboard.press("Escape");
  await expect(register).toBeFocused();
  await login.click();
  await expect(dialog).toHaveAccessibleName("Вход");
  await dialog.getByRole("button", { name: "Продолжить с Telegram" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(login).toHaveCount(0);
  await expect(register).toHaveCount(0);
  await expect(request.getByRole("button", { name: "Отправить", exact: true })).toBeEnabled();
  await expect(page).toHaveURL(url);
  await page.getByRole("button", { name: "Выйти" }).click();
  await expect(login).toBeVisible();
  await expect(register).toBeVisible();
});

test("sign-in and registration use one dialog and keep the current page", async ({ page }) => {
  const url = "/montenegro/ru/partners?from=test#top";
  await page.goto(url);
  const header = page.getByRole("banner");
  const signIn = header.getByRole("button", { name: "Войти", exact: true });
  const original = await signIn.elementHandle();
  const register = header.getByRole("button", { name: "Регистрация" });
  const dialog = page.getByRole("dialog");
  await signIn.click();
  await expect(dialog).toHaveAccessibleName("Вход");
  const bounds = await dialog.boundingBox();
  expect(Math.abs(bounds!.x * 2 + bounds!.width - page.viewportSize()!.width)).toBeLessThan(2);
  expect(bounds!.y).toBeGreaterThan(0);
  expect(bounds!.y * 2 + bounds!.height).toBeLessThan(page.viewportSize()!.height);
  await expect(dialog.getByRole("switch")).toHaveCount(0);
  await expect(dialog).not.toContainText("При первом входе");
  await expect(dialog).not.toContainText("Если аккаунт уже есть");
  const telegram = dialog.getByRole("button", { name: "Продолжить с Telegram" });
  await expect(telegram).toBeVisible();
  const signInColor = await telegram.evaluate((node) => getComputedStyle(node).backgroundColor);
  await page.keyboard.press("Escape");
  await expect(signIn).toBeFocused();
  await register.click();
  await expect(dialog).toHaveAccessibleName("Регистрация");
  await expect(dialog).not.toContainText("Деморежим");
  await dialog.getByRole("checkbox").check();
  const email = dialog.getByRole("button", { name: "Продолжить с Email", exact: true });
  expect(signInColor).not.toBe("rgba(0, 0, 0, 0)");
  for (const button of [telegram, email]) {
    await expect(button).toBeEnabled();
    await expect(button).toHaveCSS("background-color", signInColor);
  }
  await expect(dialog.getByRole("switch")).not.toBeChecked();
  await expect(dialog).toContainText("Если аккаунт уже есть");
  await dialog.getByRole("button", { name: "Продолжить с Telegram" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(header.getByText("Harry Potter")).toBeVisible();
  await expect(register).toHaveCount(0);
  await expect(page).toHaveURL(url);
  const signOut = header.getByRole("button", { name: "Выйти" });
  await expect(header.getByRole("button", { name: /Сменить аккаунт/ })).toBeFocused();
  expect(await signOut.evaluate((node, initial) => node === initial, original)).toBe(true);
  await expect(signOut).not.toHaveAttribute("aria-haspopup");
  await signOut.click();
  await expect(register).toBeVisible();
  await expect(signIn).toBeFocused();
  expect(await signIn.evaluate((node, initial) => node === initial, original)).toBe(true);
  await expect(signIn).toHaveAttribute("aria-haspopup", "dialog");
  await expect(page).toHaveURL(url);
});

test("registration keeps the provider choice through email verification and upgrades a customer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  const source = "/montenegro/ru/partners?ref=test#top";
  await page.goto(source);
  const banner = page.getByRole("banner");
  const register = banner.getByRole("button", { name: "Регистрация" });
  const dialog = page.getByRole("dialog");
  const option = dialog.getByRole("switch", { name: "Зарегистрироваться как исполнитель" });
  const hint = "После регистрации мы предложим вам заполнить профиль исполнителя.";
  await register.click();
  const note = dialog.getByText(hint);
  await expect(note).toBeVisible();
  await expect(option).not.toBeChecked();
  await expect(option).toHaveAccessibleDescription(hint);
  const initialBounds = await dialog.boundingBox();
  await option.check();
  await expect(option).toHaveAccessibleDescription(hint);
  await expect(note).toHaveCSS("text-align", /^(start|left)$/);
  expect(await dialog.boundingBox()).toEqual(initialBounds);
  const submit = dialog.getByRole("button", { name: "Продолжить с Email", exact: true });
  const buttonBox = await submit.boundingBox();
  const noteBox = await note.boundingBox();
  await expect(dialog.getByRole("link")).toHaveCount(2);
  const choiceBox = await option.locator("..").boundingBox();
  const telegramBox = await dialog
    .getByRole("button", { name: "Продолжить с Telegram" })
    .boundingBox();
  if (!buttonBox || !noteBox || !choiceBox || !telegramBox)
    throw new Error("Missing registration controls");
  expect(noteBox.y + noteBox.height).toBeLessThanOrEqual(buttonBox.y);
  expect(telegramBox.y - choiceBox.y - choiceBox.height).toBeGreaterThanOrEqual(24);
  expect(await dialog.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
  await page.keyboard.press("Escape");
  await register.click();
  await expect(option).not.toBeChecked();
  await dialog.getByRole("checkbox").check();
  await dialog.getByRole("button", { name: "Продолжить с Telegram" }).click();
  await expect(banner.getByText("Harry Potter")).toBeVisible();
  await expect(page).toHaveURL(source);
  await banner.getByRole("button", { name: "Выйти" }).click();
  await register.click();
  await option.check();
  await dialog.getByRole("checkbox").check();
  await submit.click();
  const code = dialog.getByLabel("Код из письма");
  await expect(code).toBeVisible();
  await expect(dialog.getByRole("link")).toHaveCount(0);
  const registrationBounds = await dialog.boundingBox();
  await code.fill("000000");
  await code.press("Enter");
  await expect(dialog.getByText("Неверный код")).toBeVisible();
  expect(await dialog.boundingBox()).toEqual(registrationBounds);
  await expect(page).toHaveURL(source);
  await expect(option).toHaveCount(0);
  await expect(note).toHaveCount(0);
  await expect(dialog).not.toContainText("Если аккаунт уже есть");
  await expect(
    dialog.getByRole("button", { name: "Зарегистрироваться", exact: true }),
  ).toBeVisible();
  await dialog.getByRole("button", { name: "Изменить email" }).click();
  await expect(option).toBeChecked();
  await submit.click();
  await expect(code).toHaveValue("");
  await expect(code).not.toBeFocused();
  await code.fill("  123456\u00a0 ");
  await code.press("Enter");
  await expect(page).toHaveURL("/montenegro/ru/provider/profile");
  await expect(page.locator("main > h1")).toHaveText("Профиль исполнителя");
  await expect(banner.getByText("Harry Potter")).toBeVisible();
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "Кабинет заказчика" }),
  ).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(source);
  await expect(dialog).toHaveCount(0);
});

test("Telegram registration opens the localized profile and ordinary sign-in stays in place", async ({
  page,
}) => {
  const source = "/montenegro/en/partners?ref=telegram#top";
  await page.goto(source);
  const banner = page.getByRole("banner");
  const dialog = page.getByRole("dialog");
  const telegram = dialog.getByRole("button", { name: "Continue with Telegram" });
  await banner.getByRole("button", { name: "Registration" }).click();
  await dialog.getByRole("switch", { name: "Register as a service provider" }).check();
  await dialog.getByRole("checkbox").check();
  await telegram.click();
  await expect(page).toHaveURL("/montenegro/en/provider/profile");
  await page.goBack();
  await banner.getByRole("button", { name: "Sign out" }).click();
  await banner.getByRole("button", { name: "Sign in", exact: true }).click();
  await telegram.click();
  await expect(banner.getByText("Harry Potter")).toBeVisible();
  await expect(page).toHaveURL(source);
});

test("leaving the account via logout replaces the page with the localized customer home", async ({
  page,
}) => {
  await page.goto("/montenegro/en/partners");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Telegram/ })
    .click();
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: glossary.terms.account.en })
    .click();
  await expect(page).toHaveURL("/montenegro/en/account");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL("/montenegro/en");
  await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveText(
    glossary.terms["hero.title"].en,
  );
  await page.goBack();
  await expect(page).toHaveURL("/montenegro/en/partners");
});

test("toolbar buttons share hover insets and press feedback across account states", async ({
  page,
}) => {
  await page.goto("/montenegro/ru");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const header = page.getByRole("banner");
  const expected = BUTTON_PRESS_ENABLED ? "0px 1px" : "none";
  const controls = header.locator('button:enabled:not([data-action="request"])');
  await expect(header.getByRole("button", { name: "Войти" })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const inset = await controls.first().evaluate((node) => getComputedStyle(node).paddingLeft);
  expect(parseFloat(inset)).toBeGreaterThan(0);
  for (const signedIn of [false, true]) {
    if (signedIn) {
      await header.getByRole("button", { name: "Войти" }).click();
      await page
        .getByRole("dialog")
        .getByRole("button", { name: /Telegram/ })
        .click();
      await expect(header.getByRole("button", { name: /Сменить аккаунт/ })).toBeVisible();
    }
    await expect(controls).toHaveCount(5);
    for (const button of await controls.all()) {
      await button.hover();
      await expect(button).toHaveCSS("padding-left", inset);
      await expect(button).toHaveCSS("padding-right", inset);
      await expect(button).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await page.mouse.down();
      await expect(button).toHaveCSS("translate", expected);
      await page.mouse.move(1, 1);
      await page.mouse.up();
      await expect(button).toHaveCSS("translate", "none");
    }
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await controls.last().hover();
  await page.mouse.down();
  await expect(controls.last()).toHaveCSS("translate", "none");
  await page.mouse.up();
});

test("the session button precedes its label in a single row across languages", async ({ page }) => {
  const header = page.getByRole("banner");
  for (const lang of ["ru", "en", "me"] as const) {
    await page.goto("/montenegro/" + lang);
    const open = header.getByRole("button", {
      name: glossary.terms["auth.sign_in"][lang],
      exact: true,
    });
    const register = header.getByRole("button", {
      name: glossary.terms["auth.register"][lang],
      exact: true,
    });
    await expect(register).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 750 });
      const before = await open.boundingBox();
      const original = await open.elementHandle();
      const language = await header.getByRole("button").first().boundingBox();
      if (width === 320) {
        expect(before!.y).toBeGreaterThan(language!.y);
        expect(before!.x).toBe(language!.x);
      }
      const label = await register.boundingBox();
      const registrationText = await register
        .getByText(glossary.terms["auth.register"][lang])
        .boundingBox();
      const secondary = await register.elementHandle();
      expect(before!.x + before!.width).toBeLessThan(label!.x);
      expect(before!.y).toBe(label!.y);
      expect(label!.x + label!.width).toBeLessThanOrEqual(width);
      await register.click();
      await page.getByRole("dialog").getByRole("checkbox").check();
      await page
        .getByRole("dialog")
        .getByRole("button", { name: /Telegram/ })
        .click();
      const exit = header.getByRole("button", {
        name: glossary.terms["auth.sign_out"][lang],
        exact: true,
      });
      await expect(exit).toBeVisible();
      expect(await exit.evaluate((node, initial) => node === initial, original)).toBe(true);
      const name = await header.getByText("Harry Potter").boundingBox();
      const exitBounds = await exit.boundingBox();
      expect(exitBounds!.y).toBe(before!.y);
      const switcher = header.getByRole("button", { name: /Harry Potter/ });
      expect(await switcher.evaluate((node, initial) => node === initial, secondary)).toBe(true);
      const current = await switcher.boundingBox();
      expect(exitBounds!.x + exitBounds!.width).toBeLessThan(current!.x);
      expect(name!.x).toBeGreaterThan(current!.x);
      if (width === 1280) {
        const lastLink = await header
          .getByRole("navigation")
          .getByRole("link")
          .last()
          .boundingBox();
        const right = lastLink!.x + lastLink!.width;
        expect(registrationText!.x + registrationText!.width).toBeCloseTo(right, 1);
        expect(name!.x + name!.width).toBeCloseTo(right, 1);
        expect(current).toEqual(label);
      } else {
        const cabinet = header.getByRole("link", {
          name: glossary.terms.account[lang],
          exact: true,
        });
        expect((await cabinet.boundingBox())!.x).toBeLessThan(exitBounds!.x);
        const content = await page.getByRole("main").boundingBox();
        const inset = await switcher.evaluate((node) =>
          parseFloat(getComputedStyle(node).paddingRight),
        );
        expect(current!.x + current!.width - inset).toBeCloseTo(content!.x + content!.width, 1);
      }
      expect(name!.y).toBeLessThan(before!.y + before!.height);
      expect(name!.x + name!.width).toBeLessThanOrEqual(width);
      await exit.click();
      await expect(open).toBeVisible();
      expect(await open.evaluate((node, initial) => node === initial, original)).toBe(true);
    }
  }
});

test("personal navigation opens the correct customer cabinet after each account switch", async ({
  page,
}) => {
  await page.goto("/serbia/ru");
  const header = page.getByRole("banner");
  const account = header.getByRole("link", { name: "Личный кабинет" });
  const menu = header.getByRole("button", { name: "Личный кабинет" });
  const signIn = header.getByRole("button", { name: "Войти", exact: true });
  const signOut = header.getByRole("button", { name: "Выйти", exact: true });
  const dialog = page.getByRole("dialog");
  const telegram = dialog.getByRole("button", { name: /Telegram/ });
  await expect(signIn).toBeVisible();
  await expect(account.or(menu)).toHaveCount(0);
  await signIn.click();
  await telegram.click();
  await account.click();
  await expect(page).toHaveURL(/\/serbia\/ru\/account$/);
  const current = page.locator('main nav [aria-current="page"]');
  await expect(current).toHaveText("Личный кабинет");
  await expect(page).toHaveTitle("Личный кабинет · VEZDOM");
  for (const [name, title] of [
    ["Albus Dumbledore", "Кабинет заказчика"],
    ["Harry Potter", "Личный кабинет"],
  ] as const) {
    await header.getByRole("button", { name: /Сменить аккаунт/ }).click();
    await dialog.getByRole("button", { name: new RegExp(name) }).click();
    await expect(page).toHaveURL("/serbia/ru");
    await page.getByRole("contentinfo").getByRole("link", { name: title, exact: true }).click();
    await expect(page).toHaveURL(/\/serbia\/ru\/account$/);
    await expect(current).toHaveText(title);
    await expect(page.locator("main > h1")).toHaveText(title);
    await expect(page).toHaveTitle(title + " · VEZDOM");
  }
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(
    page.getByRole("main").getByRole("heading", { name: "Мои заявки", level: 2 }),
  ).toBeVisible();
  await expect(page.locator("main section li").first()).toBeVisible();
  await signOut.click();
  await expect(page).toHaveURL(/\/serbia\/ru$/);
  await header.getByRole("button", { name: "Регистрация" }).click();
  await dialog.getByRole("switch").check();
  await dialog.getByRole("checkbox").check();
  await telegram.click();
  await expect(page).toHaveURL(/\/provider\/profile$/);
  await menu.press("Enter");
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await header.getByRole("link", { name: "Кабинет заказчика" }).click();
  await expect(page).toHaveURL(/\/serbia\/ru\/account$/);
  await expect(current).toHaveText("Кабинет заказчика");
  await expect(page).toHaveTitle("Кабинет заказчика · VEZDOM");
  await page.setViewportSize({ width: 320, height: 680 });
  await menu.click();
  const provider = header.getByRole("link", { name: "Кабинет исполнителя" });
  await expect(provider).toBeInViewport({ ratio: 1 });
  await provider.click();
  await expect(page).toHaveURL(/\/serbia\/ru\/provider\/profile$/);
  await expect(current).toHaveText("Профиль исполнителя");
  await expect(page).toHaveTitle("Профиль исполнителя · VEZDOM");
  await signOut.click();
  await expect(page).toHaveURL(/\/serbia\/ru\/partners$/);
  await expect(account.or(menu)).toHaveCount(0);
});

test("header menus mark the current destination only when there is a selection", async ({
  page,
}) => {
  await page.goto("/montenegro/ru");
  const header = page.getByRole("banner");
  const dialog = page.getByRole("dialog");
  const cabinet = header.getByRole("button", { name: "Личный кабинет" });
  const customer = header.getByRole("link", { name: "Кабинет заказчика" });
  const provider = header.getByRole("link", { name: "Кабинет исполнителя" });
  await header.getByRole("button", { name: "Войти", exact: true }).click();
  await dialog.getByRole("button", { name: /Telegram/ }).click();
  await expect(header.getByRole("link", { name: "Личный кабинет" })).toBeVisible();
  await expect(cabinet).toHaveCount(0);
  await header.getByRole("button", { name: /Сменить аккаунт/ }).click();
  await dialog.getByRole("button", { name: /Albus Dumbledore/ }).click();
  await cabinet.click();
  await expect(customer.locator("svg")).toHaveCount(0);
  await expect(provider.locator("svg")).toHaveCount(0);
  await provider.click();
  await expect(page).toHaveURL("/montenegro/ru/provider");
  const weight = await page
    .locator("html")
    .evaluate((root) => getComputedStyle(root).getPropertyValue("--menu-selected-weight").trim());
  for (const [trigger, selected] of [
    ["Язык Русский", "Русский"],
    ["Страна Черногория", "Черногория"],
    ["Раздел Исполнителям", "Исполнителям"],
    ["Личный кабинет", "Кабинет исполнителя"],
  ] as const) {
    await header.getByRole("button", { name: trigger }).click();
    const option = header.getByRole("link", { name: selected, exact: true });
    await expect(option.locator("svg")).toBeVisible();
    await expect(option).toHaveCSS("font-weight", weight);
  }
  await expect(customer.locator("svg")).toHaveCount(0);
  await customer.click();
  await expect(page).toHaveURL("/montenegro/ru/account");
  await cabinet.click();
  await expect(customer.locator("svg")).toBeVisible();
  await expect(provider.locator("svg")).toHaveCount(0);
});

test("email aligns the name and anchors without shifting Telegram controls", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 850 });
  await page.goto("/montenegro/ru");
  const header = page.getByRole("banner");
  const open = header.getByRole("button", { name: "Войти", exact: true });
  const exit = header.getByRole("button", { name: "Выйти", exact: true });
  const dialog = page.getByRole("dialog");
  const name = header.locator('[dir="auto"][title]');
  const nameFont = () => name.evaluate((node) => getComputedStyle(node).font);
  const divider = header.locator('[data-session] > [aria-hidden="true"]');
  const anchors = header.getByRole("navigation").getByRole("link");
  const last = anchors.last();
  const alignment = async () =>
    (await last.evaluate((el) => el.getBoundingClientRect().right)) -
    (await name.evaluate((el) => el.getBoundingClientRect().right));
  const telegram = async () => {
    await open.click();
    await dialog.getByRole("button", { name: /Telegram/ }).click();
    const switcher = header.getByRole("button", { name: /Сменить аккаунт/ });
    await expect(switcher).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expect.poll(alignment).toBeCloseTo(0, 1);
    return {
      icon: await switcher.locator("svg").boundingBox(),
      font: await nameFont(),
      name: await name.boundingBox(),
      divider: await divider.boundingBox(),
      exit: await exit.boundingBox(),
      last: await last.boundingBox(),
    };
  };
  const original = await telegram();
  await exit.click();
  for (const address of ["harry@example.com", "a@b.co", "extremelylongname@example.com"]) {
    await open.click();
    const email = dialog.getByLabel("Email", { exact: true });
    await email.fill(address);
    await email.press("Enter");
    const code = dialog.getByLabel("Код из письма");
    await code.fill("123456");
    await code.press("Enter");
    if (address !== "harry@example.com") {
      await dialog
        .getByRole("checkbox", { name: "Я прочитал(а) и принимаю условия использования" })
        .check();
      await dialog.getByRole("button", { name: "Зарегистрироваться", exact: true }).click();
    }
    await expect(exit).toBeVisible();
    await expect.poll(alignment).toBeCloseTo(0, 1);
    expect(await divider.boundingBox()).toEqual(original.divider);
    expect(await exit.boundingBox()).toEqual(original.exit);
    expect((await name.boundingBox())?.x).toBe(original.icon?.x);
    expect(await nameFont()).toBe(original.font);
    for (const width of [320, 390, 1008, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      expect(await header.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
    await expect.poll(alignment).toBeCloseTo(0, 1);
    await exit.click();
  }
  expect(await telegram()).toEqual(original);
});

test("mobile email demo validates the code, allows editing and resets on close", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto("/montenegro/ru");
  const open = page.getByRole("button", { name: "Войти" });
  const dialog = page.getByRole("dialog");
  await open.click();
  await dialog.getByLabel("Email").fill("check@example.com");
  const privacy = dialog.getByRole("link", { name: "Политика конфиденциальности", exact: true });
  await expect(privacy).toHaveCount(0);
  const request = dialog.getByRole("button", { name: "Продолжить с Email", exact: true });
  await request.click();
  await expect(privacy).toHaveCount(0);
  await dialog.getByRole("button", { name: "Изменить email" }).click();
  await expect(privacy).toHaveCount(0);
  await expect(dialog.getByLabel("Email")).toHaveValue("check@example.com");
  await expect(dialog.getByLabel("Email")).not.toBeFocused();
  await request.click();
  const code = dialog.getByLabel("Код из письма");
  await expect(code).toBeVisible();
  const loginBounds = await dialog.boundingBox();
  await code.fill("123 456");
  await expect(code).toHaveCSS("outline-style", "none");
  await code.press("Enter");
  await expect(dialog.getByRole("alert")).toHaveText("Неверный код");
  expect(await dialog.boundingBox()).toEqual(loginBounds);
  await dialog.getByRole("button", { name: "Закрыть" }).click();
  await expect(open).toBeFocused();
  await open.click();
  await expect(dialog.getByLabel("Email")).toHaveValue("harry@example.com");
  await request.click();
  await code.fill("  123456\u00a0 ");
  await dialog.getByRole("button", { name: "Войти", exact: true }).click();
  await expect(page.getByRole("banner").getByText("Harry Potter")).toBeVisible();
  await expect(page).toHaveURL("/montenegro/ru");
});

test("anonymous document requests for all private routes match an unknown page", async ({
  page,
}) => {
  const root = "/serbia/ru/";
  const reference = await page.goto(root + "unknown");
  expect(reference?.status()).toBe(404);
  const title = "404 · Страница не найдена · VEZDOM";
  await expect(page).toHaveTitle(title);
  const main = page.getByRole("main");
  const fallback = await main.innerText();
  const privateData: string[] = [];
  page.on("request", (r) => {
    if (new URL(r.url()).pathname === "/api/portal/requests") privateData.push(r.url());
  });
  for (const path of [
    "account",
    "account/request",
    "provider",
    "provider/profile",
    "car-rental/company",
    "_office",
    "_office/customers",
    "_office/rentals",
  ]) {
    const response = await page.goto(root + path + "?ref=test#section");
    expect(response?.status()).toBe(404);
    await expect(page).toHaveTitle(title);
    expect(await main.innerText()).toBe(fallback);
    await expect(main.getByRole("link", { name: "Главная", exact: true })).toHaveAttribute(
      "href",
      "/serbia/ru",
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  }
  expect(privateData).toEqual([]);
  expect((await page.goto(root + "_office/sign-in"))?.status()).toBe(200);
});

test("direct URL, language, back, office and unknown paths", async ({ page }) => {
  await page.goto("/montenegro/ru/services/cleaning?ref=test#section");
  const header = page.getByRole("banner");
  await expect(header.getByRole("button", { name: "Страна Черногория" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Уборка и химчистка");
  await expect(page).toHaveTitle("Уборка и химчистка · VEZDOM");
  await page.getByRole("button", { name: /Русский|^RU$/ }).click();
  await page.getByRole("banner").getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/montenegro\/en\/services\/cleaning\?ref=test#section$/);
  await expect(header.getByRole("button", { name: "Country Montenegro" })).toBeVisible();
  await expect(page.locator("h1")).toHaveText("Cleaning and upholstery care");
  await page.goBack();
  await expect(header.getByRole("button", { name: "Страна Черногория" })).toBeVisible();
  await expect(page.locator("h1")).toHaveText("Уборка и химчистка");
  await page.goto("/montenegro/ru/_office");
  await expect(page.locator("h1")).toHaveText("404 · Страница не найдена");
  await page.goto("/montenegro/me/_office/customers");
  await expect(page.locator("html")).toHaveAttribute("lang", "cnr-Latn");
  await expect(page.locator("h1")).toHaveText("404 · Stranica nije pronađena");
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

test("the section menu reflects the current route, locale and browser history", async ({
  page,
}) => {
  await page.goto("/");
  const banner = page.getByRole("banner");
  const title = page.getByRole("heading", { level: 1 });
  const trigger = sectionMenu(page);
  await expect(title).toHaveText(glossary.terms["hero.title"].ru);
  await expect(trigger).toHaveText("Заказчикам");
  const original = await trigger.elementHandle();
  await trigger.press("Enter");
  const customers = banner.getByRole("link", { name: "Заказчикам" });
  const providers = banner.getByRole("link", { name: "Исполнителям" });
  await expect(customers).toHaveAttribute("aria-current", "page");
  await expect(providers).toHaveAttribute("href", "/montenegro/ru/partners");
  await page.keyboard.press("Tab");
  await expect(customers).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(providers).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/montenegro\/ru\/partners$/);
  await expect(title).toHaveText(glossary.terms["partners.title"].ru);
  await expect(trigger).toHaveText("Исполнителям");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect(await trigger.evaluate((node, initial) => node === initial, original)).toBe(true);
  await trigger.click();
  await expect(customers).toHaveAttribute("href", "/montenegro/ru");
  await expect(providers).toHaveAttribute("aria-current", "page");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await page.goBack();
  await expect(trigger).toHaveText("Заказчикам");
  await page.goForward();
  await expect(trigger).toHaveText("Исполнителям");
  await banner.getByRole("button", { name: /Русский/ }).click();
  await banner.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/montenegro\/en\/partners$/);
  await expect(page).toHaveTitle(glossary.translation.forProviders.en + " · " + brand);
  await expect(sectionMenu(page, "en")).toHaveText(glossary.translation.forProviders.en);
  await chooseSection(page, "For customers", "en");
  await expect(page).toHaveURL(/\/montenegro\/en$/);
  await expect(title).toHaveText(glossary.terms["hero.title"].en);
  await chooseSection(page, glossary.translation.forProviders.en, "en");
  await banner.getByRole("link", { name: "VEZDOM" }).click();
  await expect(page).toHaveURL(/\/montenegro\/en$/);
  await expect(title).toHaveText(glossary.terms["hero.title"].en);
  await page.goto("/montenegro/me/partners");
  await expect(title).toHaveText(glossary.terms["partners.title"].me);
  await chooseSection(page, "Za naručioce", "me");
  await expect(page).toHaveURL(/\/montenegro\/me$/);
  await expect(title).toHaveText(glossary.terms["hero.title"].me);
  await page.goto("/montenegro/me/unknown");
  await expect(sectionMenu(page, "me")).toHaveText("Za naručioce");
  await sectionMenu(page, "me").click();
  await expect(banner.getByRole("link", { name: "Za izvođače" })).toHaveAttribute(
    "href",
    "/montenegro/me/partners",
  );
  await page.keyboard.press("Escape");
  await banner.getByRole("link", { name: "Na početnu" }).click();
  await expect(page).toHaveURL(/\/montenegro\/me$/);
  await expect(title).toHaveText(glossary.terms["hero.title"].me);
});

test("the country menu and the label above breadcrumbs follow the URL and history", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/montenegro/ru/partners?ref=menu#top");
  const header = page.getByRole("banner");
  const expectCountry = async (name: string) => {
    await expect(header.getByRole("button", { name: "Страна " + name })).toBeVisible();
    await expect(page.locator("[data-country]")).toHaveText(SHOW_PAGE_COUNTRY ? [name] : []);
  };
  await expectCountry("Черногория");
  const contacts = page.getByRole("contentinfo").locator("address");
  const original = await contacts.innerText();
  await header.getByRole("button", { name: "Страна Черногория" }).click();
  const serbia = header.getByRole("link", { name: "Сербия" });
  await expect(serbia).toBeInViewport({ ratio: 1 });
  await serbia.click();
  await expect(page).toHaveURL("/serbia/ru/partners?ref=menu#top");
  await expectCountry("Сербия");
  await expect(contacts).toHaveText(original, { useInnerText: true });
  await expect(contacts.locator('a[href^="tel:"]')).toHaveAttribute("href", "tel:+38268414264");
  await expect(sectionMenu(page)).toHaveText("Исполнителям");
  await page.goBack();
  await expectCountry("Черногория");
  await page.goForward();
  await page.reload();
  await expectCountry("Сербия");
  await header.getByRole("button", { name: "Страна Сербия" }).click();
  await expect(header.getByRole("link", { name: "Сербия" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await header.getByRole("link", { name: "Черногория" }).click();
  await expectCountry("Черногория");
});

test("the header keeps locale menus and one primary action across showcases", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/montenegro/ru?ref=menu#top");
  const header = page.getByRole("banner");
  const country = header.getByRole("button", { name: "Страна Черногория" });
  const language = header.getByRole("button", { name: "Язык Русский" });
  await language.click();
  await country.click();
  await expect(language).toHaveAttribute("aria-expanded", "false");
  const current = header.getByRole("link", { name: "Черногория" });
  await expect(current).toHaveAttribute("href", "/montenegro/ru?ref=menu#top");
  await expect(current).toHaveAttribute("aria-current", "page");
  await expect(current).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Escape");
  await expect(country).toBeFocused();
  const request = header.getByRole("button", { name: "Оформить заявку" });
  await expect(request).toHaveAttribute("aria-haspopup", "dialog");
  await chooseSection(page, "Исполнителям");
  const become = header.getByRole("button", { name: "Стать исполнителем" });
  await expect(become).toHaveAttribute("aria-haspopup", "dialog");
  await expect(request).toHaveCount(0);
  await language.click();
  await header.getByRole("link", { name: "English" }).click();
  await expect(header.getByRole("button", { name: "Country Montenegro" })).toBeVisible();
  await expect(header.getByRole("button", { name: "Become a service provider" })).toHaveAttribute(
    "aria-haspopup",
    "dialog",
  );
});

test("showcase photos fade in after loading in both directions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/montenegro/ru");
  const photo = page.locator("main img").first();
  const duration = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--hero-fade-duration").trim(),
  );
  const seconds = duration.endsWith("ms") ? parseFloat(duration) / 1000 : parseFloat(duration);
  for (const [section, alt] of [
    ["Исполнителям", glossary.terms["partners.photo"].ru],
    ["Заказчикам", glossary.terms["hero.photo"].ru],
  ] as const) {
    await chooseSection(page, section);
    await expect(photo).toHaveAttribute("alt", alt);
    await expect(photo).toHaveAttribute("data-loaded", "true");
    await expect(photo).not.toHaveCSS("animation-name", "none");
    await expect(photo).toHaveCSS("animation-duration", seconds + "s");
    await expect(photo).toHaveCSS("opacity", "1");
  }
});

test("the provider showcase has its own photo, guest prompt, questions and support route", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/montenegro/ru");
  const photo = page.locator("main img").first();
  const customerPhoto = await photo.getAttribute("src");
  await chooseSection(page, "Исполнителям");
  await expect(page.locator("main h1")).toHaveText(glossary.terms["partners.title"].ru);
  await expect(photo).toHaveAttribute("alt", glossary.terms["partners.photo"].ru);
  expect(await photo.getAttribute("src")).not.toBe(customerPhoto);
  await expect(photo).toHaveAttribute("data-loaded", "true");
  await expect(photo).toHaveCSS("animation-name", "none");
  await expect(page.locator("#services, #request")).toHaveCount(0);
  await expect(page.locator("#how li")).toHaveCount(3);
  await expect(page.locator("#about h3")).toHaveCount(3);
  await expect(
    page.locator("#join").getByRole("button", { name: "Стать исполнителем" }),
  ).toBeEnabled();
  await expect(page.locator("#join").getByRole("button", { name: "войдите" })).toBeVisible();
  const rows = page.locator("#questions summary");
  await expect(rows).toHaveCount(3);
  await rows.first().click();
  await expect(page.locator("#questions details[open]")).toContainText(
    glossary.terms["faq.partners.requests.answer"].ru,
  );
  await page.locator("#questions").getByRole("link", { name: "Связаться с поддержкой" }).click();
  await expect(page).toHaveURL("/montenegro/ru/provider/support");
});

test("the header links only to sections mounted on the current showcase", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/montenegro/ru");
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
  const nav = page.getByRole("navigation", { name: "Основная навигация" });
  for (const heading of ["Заказчикам", "Исполнителям"]) {
    await expect(sectionMenu(page)).toHaveText(heading);
    const target = heading === "Заказчикам" ? "Исполнителям" : "Заказчикам";
    const anchors =
      heading === "Заказчикам"
        ? ([
            ["Как это работает", "#how"],
            ["Услуги", "#services"],
            ["О сервисе", "#about"],
            ["Вопросы", "#questions"],
          ] as const)
        : ([
            ["Как это работает", "#how"],
            ["О сервисе", "#about"],
            ["Вопросы", "#questions"],
          ] as const);
    await expect(nav.getByRole("link")).toHaveText(anchors.map(([name]) => name));
    await expect(nav.locator("li > [aria-hidden=true]")).toHaveCount(anchors.length - 1);
    for (const [name, anchor] of anchors) {
      const section = nav.getByRole("link", { name, exact: true });
      await expect(section).toBeVisible();
      await expect(section).toHaveAttribute("href", anchor);
      await section.click();
      await expect(page.locator(anchor + " h2")).toBeInViewport();
      expect(new URL(page.url()).hash).toBe(anchor);
      await expect(page.locator("html")).toHaveCSS("scroll-behavior", "smooth");
    }
    await chooseSection(page, target);
  }
});

for (const [width, height] of [
  [1440, 1440],
  [768, 1024],
  [390, 844],
] as const) {
  test(`showcase anchors meet the header and bands span the viewport at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/montenegro/ru#request");
    await page.locator("#request").waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const [index, id] of ["request", "about", "how", "services", "questions"].entries()) {
      if (index > 0) {
        await page.locator(`header a[href="#${id}"]`).click();
      }
      await expect
        .poll(() =>
          page.locator("#" + id).evaluate((section) => {
            const header = document.querySelector("header")!.getBoundingClientRect();
            return Math.max(
              Math.abs(header.top),
              Math.abs(section.getBoundingClientRect().top - header.bottom),
            );
          }),
        )
        .toBeLessThan(1);
    }
    const headingInset = (id: string) =>
      page
        .locator("#" + id)
        .evaluate(
          (section) =>
            section.querySelector("h2")!.getBoundingClientRect().top -
            section.getBoundingClientRect().top,
        );
    const catalogInset = await headingInset("services");
    expect(catalogInset).toBeGreaterThan(0);
    expect(await headingInset("request")).toBe(catalogInset);
    for (const id of ["how", "about", "questions"]) {
      const edges = await page.locator("#" + id).evaluate((section) => {
        const { left, right } = section.getBoundingClientRect();
        const { clientWidth, scrollWidth } = document.documentElement;
        const heading = section.querySelector("h2")!.getBoundingClientRect();
        const main = section.closest("main")!.getBoundingClientRect();
        return [left, right - clientWidth, scrollWidth - clientWidth, heading.left - main.left];
      });
      expect(edges).toEqual([0, 0, 0, 0]);
    }
    const rowsAlign = await page.locator("#questions details").evaluateAll((items) =>
      items.every((item) => {
        const divider = item.getBoundingClientRect();
        const row = item.querySelector("summary")!.getBoundingClientRect();
        return row.left === divider.left && row.right === divider.right;
      }),
    );
    expect(rowsAlign).toBe(true);
    const gapBeforeFooter = await page.locator("#questions").evaluate((section) => {
      const footer = document.querySelector("footer")!.getBoundingClientRect();
      return footer.top - section.getBoundingClientRect().bottom;
    });
    expect(gapBeforeFooter).toBeGreaterThan(0);
  });
}

test("reload starts at the top without losing the query or the previous history position", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/montenegro/ru?ref=test#services");
  await expect(page.locator("#services h2")).toBeInViewport();
  await page.evaluate(() => document.fonts.ready);
  const position = await page.evaluate(() => scrollY);
  await page.locator('header a[href="#about"]').click();
  await expect(page.locator("#about h2")).toBeInViewport();
  await page.reload();
  await expect(page).toHaveURL("/montenegro/ru?ref=test");
  await expect(page.locator("main h1")).toBeInViewport();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect(page).toHaveURL("/montenegro/ru?ref=test#services");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(position);
  await page.goForward();
  await page.evaluate(() => window.scrollTo(0, 500));
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(500);
  await page.reload();
  await expect(page.locator("main h1")).toBeInViewport();
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test("locale switches keep manual scroll after a section jump and Back restores it", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.goto("/montenegro/ru?ref=menu");
  await page.evaluate(() => document.fonts.ready);
  const header = page.getByRole("banner");
  for (const [hash, menu, option, path] of [
    ["#services", "Страна Черногория", "Сербия", "/serbia/ru"],
    ["#services", "Язык Русский", "English", "/montenegro/en"],
    ["#about", "Страна Черногория", "Сербия", "/serbia/ru"],
    ["#about", "Язык Русский", "English", "/montenegro/en"],
  ] as const) {
    await header.locator(`a[href="${hash}"]`).click();
    await expect(page.locator(hash + " h2")).toBeInViewport();
    const position = await page.evaluate(() => {
      window.scrollBy(0, 340);
      return scrollY;
    });
    await header.getByRole("button", { name: menu }).click();
    await header.getByRole("link", { name: option }).click();
    await expect(page).toHaveURL(path + "?ref=menu");
    // Translated cards can reflow by one line in either direction.
    const tolerance = option === "English" ? 48 : 0;
    const displacement = async () => Math.abs((await page.evaluate(() => scrollY)) - position);
    expect(await displacement()).toBeLessThanOrEqual(tolerance);
    await page.goBack();
    await expect(page).toHaveURL("/montenegro/ru?ref=menu" + hash);
    await expect.poll(displacement).toBeLessThanOrEqual(tolerance);
  }
});

test("questions support keyboard input, language changes and navigation to support", async ({
  page,
}) => {
  await page.goto("/montenegro/ru#questions");
  const section = page.locator("#questions");
  await expect(section).toHaveAccessibleName("Частые вопросы");
  const rows = section.locator("summary");
  await expect(rows).toHaveCount(8);
  await expect(rows.nth(1)).toHaveText(glossary.terms["faq.rematch"].ru);
  const collapse = section.getByTitle(glossary.terms.collapseAll.ru);
  await expect(collapse).toBeHidden();
  await rows.first().hover();
  await expect(rows.first()).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await rows.first().press("Enter");
  await expect(collapse).toBeVisible();
  await expect(collapse).toHaveCSS("cursor", "pointer");
  await rows.first().press("Enter");
  await expect(collapse).toBeHidden();
  await rows.first().press("Enter");
  await rows.nth(1).press("Space");
  const expanded = section.locator("details[open]");
  await expect(expanded).toHaveCount(2);
  await expect(expanded.nth(1)).toContainText(glossary.terms["faq.rematch.answer"].ru);
  await page.getByRole("contentinfo").getByRole("link", { name: "English" }).click();
  await expect(section).toHaveAccessibleName("Frequently asked questions");
  await expect(expanded).toHaveCount(2);
  await expect(expanded.nth(1)).toContainText(glossary.terms["faq.rematch.answer"].en);
  await page.setViewportSize({ width: 320, height: 780 });
  const collapseEn = section.getByRole("button", { name: glossary.terms.collapseAll.en });
  await expect(collapseEn).toBeVisible();
  await collapseEn.press("Enter");
  await expect(expanded).toHaveCount(0);
  await expect(collapseEn).toBeHidden();
  await expect(rows.first()).toBeFocused();
  const name = glossary.terms["support.contact"].en;
  const support = section.getByRole("link", { name });
  await expect(support).toHaveAttribute("href", "/montenegro/en/support");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await support.click();
  await expect(page).toHaveURL("/montenegro/en/support");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("main").locator("h1")).toHaveText(name);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("country changes keep scroll room below the final section on tall screens", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 1440 });
  await page.goto("/montenegro/ru#questions");
  await expect(page.locator("#questions h2")).toBeInViewport();
  await page.evaluate(() => document.fonts.ready);
  const position = await page.evaluate(() => {
    window.scrollBy(0, -130);
    return scrollY;
  });
  const header = page.getByRole("banner");
  await header.getByRole("button", { name: "Страна Черногория" }).click();
  await header.getByRole("link", { name: "Сербия" }).click();
  await expect(page).toHaveURL("/serbia/ru");
  expect(await page.evaluate(() => scrollY)).toBe(position);
});

test("the catalog keeps three equal columns and groups small sections on shared rows", async ({
  page,
}) => {
  await page.goto("/montenegro/ru");
  const catalog = page.locator("#services");
  await expect(catalog.getByRole("link")).toHaveCount(16);
  await expect(catalog.locator("a svg[viewBox]:not(.lucide)")).toHaveCount(16);
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1440, 1024, 768]) {
    await page.setViewportSize({ width, height: 900 });
    const sizes = await catalog.locator("a").evaluateAll((links) =>
      links.map((link) => {
        const { x, y, width, height } = link.getBoundingClientRect();
        return { x, y, width, height };
      }),
    );
    const first = sizes[0]!;
    for (const [index, box] of sizes.entries()) {
      expect(Math.abs(box.width - first.width)).toBeLessThan(1);
      expect(Math.abs(box.height - first.height)).toBeLessThan(1);
      expect(box.x).toBe(sizes[index % 3]!.x);
      expect(box.y).toBe(sizes[index - (index % 3)]!.y);
    }
    expect(new Set(sizes.map(({ y }) => y)).size).toBe(6);
    const headings = await catalog
      .locator("h3")
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().width));
    expect(headings.at(-1)).toBeCloseTo(headings[0]!, 0);
  }
});

test("the grouped catalog follows the selected country and opens both kinds of destination", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/serbia/ru");
  await page.locator('header a[href="#services"]').click();
  const catalog = page.locator("#services");
  await expect(catalog.getByRole("heading", { level: 3 })).toHaveText([
    "Дом",
    "Жильё и переезд",
    "Автомобиль",
    "Бизнес",
    "Документы",
    "Специалисты",
    "Другое",
  ]);
  const home = catalog.getByRole("list", { name: "Дом", exact: true });
  await expect(home.getByRole("link")).toHaveCount(3);
  const cleaning = home.getByRole("link", { name: "Уборка и химчистка" });
  await cleaning.focus();
  await cleaning.press("Enter");
  await expect(page).toHaveURL(/\/serbia\/ru\/services\/cleaning$/);
  await expect(page.locator("main h1")).toHaveText("Уборка и химчистка");
  await page.goBack();
  await expect(page).toHaveURL(/\/serbia\/ru#services$/);
  const auto = catalog.getByRole("list", { name: "Автомобиль" });
  for (const [label, slug] of [
    ["Портной", "tailoring"],
    ["Репетитор", "tutoring"],
    ["Няня", "nanny"],
  ] as const) {
    await catalog.getByRole("link", { name: label }).click();
    await expect(page).toHaveURL("/serbia/ru/services/" + slug);
    await expect(page.locator("main h1")).toHaveText(label);
    await page.goBack();
  }
  await auto.getByRole("link", { name: "Прокат авто" }).click();
  await expect(page).toHaveURL(/\/serbia\/ru\/car-rental$/);
  await expect(page.locator("main h1")).toHaveText("Прокат авто");
});

test("in-page links respect reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/montenegro/ru");
  await page.getByRole("link", { name: "О сервисе", exact: true }).press("Enter");
  await expect(page.locator("#about h2")).toBeInViewport();
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
});

test("the current section, primary action and anchors stay aligned in every language", async ({
  page,
}) => {
  const header = page.getByRole("banner");
  const links = header.getByRole("navigation").getByRole("link");
  for (const lang of ["ru", "en", "me"] as const) {
    await page.goto("/montenegro/" + lang);
    const trigger = sectionMenu(page, lang);
    const customers = glossary.translation.forCustomers[lang];
    const providers = glossary.translation.forProviders[lang];
    const primary = header
      .locator('[data-action="request"]')
      .or(header.getByRole("button", { name: glossary.terms["provider.become"][lang] }));
    await expect(trigger).toHaveText(customers);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1280, 1024, 993, 992, 768, 390, 369, 320, 305]) {
      await page.setViewportSize({ width, height: 800 });
      const desktop = width > 992;
      const anchor = desktop ? links.last() : links.first();
      const content = await page.getByRole("main").boundingBox();
      const edge = desktop ? content!.x + content!.width : content!.x;
      const positions = () =>
        Promise.all([trigger.boundingBox(), primary.boundingBox(), anchor.boundingBox()]);
      const before = await positions();
      const anchors = header.getByRole("navigation");
      const dots = anchors.locator("li > [aria-hidden=true]:visible");
      await expect(dots).toHaveCount(width <= 390 ? 2 : 3);
      const misplaced = await dots.evaluateAll((nodes) =>
        nodes.some((node) => {
          const previous = node.parentElement!.previousElementSibling!.getBoundingClientRect();
          const current = node.parentElement!.getBoundingClientRect();
          const dot = node.firstElementChild!.getBoundingClientRect();
          return (
            previous.top !== current.top || dot.left <= previous.right || dot.right >= current.left
          );
        }),
      );
      expect(misplaced).toBe(false);
      expect(before[1]!.x).toBe(before[0]!.x);
      expect(before[2]!.x + (desktop ? before[2]!.width : 0)).toBeCloseTo(edge, 1);
      await trigger.click();
      const destination = header.getByRole("link", { name: providers });
      await expect(destination).toBeInViewport({ ratio: 1 });
      await destination.click();
      await expect(trigger).toHaveText(providers);
      await expect(primary).toHaveText(glossary.terms["provider.become"][lang]);
      const after = await positions();
      expect(after[0]!.x).toBe(before[0]!.x);
      expect(after[0]!.width).not.toBe(before[0]!.width);
      expect(after[1]).toEqual(before[1]);
      expect(after[2]!.x + (desktop ? after[2]!.width : 0)).toBeCloseTo(edge, 1);
      expect(after[2]!.y).toBe(before[2]!.y);
      await chooseSection(page, customers, lang);
      await expect(trigger).toHaveText(customers);
      await expect(primary).toHaveText(glossary.terms["request.submit"][lang]);
      expect(await positions()).toEqual(before);
    }
  }
});

test("the primary action follows the section button with independent menu and anchor gaps", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/montenegro/ru");
  const header = page.getByRole("banner");
  await expect(header.getByRole("navigation").getByRole("link")).toHaveCount(4);
  await expect(header.locator('[data-action="request"]')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const sizes of [
    [8, 40, 28],
    [12, 40, 28],
    [12, 30, 28],
    [12, 30, 18],
  ]) {
    const measured = await header.evaluate((node, values) => {
      ["--toolbar-gap", "--navigation-gap", "--page-links-gap"].forEach((key, i) =>
        node.style.setProperty(key, values[i] + "px"),
      );
      const menus = Array.from(node.querySelectorAll("button[aria-controls]"));
      const section = menus[2]!;
      const marker = section.parentElement!.previousElementSibling!.getBoundingClientRect();
      const country = menus[1]!.getBoundingClientRect();
      const action = node.querySelector('[data-action="request"]')!.getBoundingClientRect();
      const [first, second] = Array.from(node.querySelectorAll("nav li a"), (el) =>
        el.getBoundingClientRect(),
      );
      return [
        action.left - section.getBoundingClientRect().left,
        marker.left - country.right,
        first!.left - action.right,
        second!.left - first!.right,
      ];
    }, sizes);
    expect(measured[0]).toBe(0);
    expect(measured[1]).toBe(sizes[0]);
    expect(measured[2]).toBeGreaterThanOrEqual(sizes[1]!);
    expect(measured[3]).toBe(sizes[2]);
  }
  for (const [path, current, target, url] of [
    ["provider/profile", "Заказчикам", "Исполнителям", "/montenegro/ru/partners"],
    ["account", "Заказчикам", "Исполнителям", "/montenegro/ru/partners"],
    ["privacy", "Заказчикам", "Исполнителям", "/montenegro/ru/partners"],
  ] as const) {
    await page.goto("/montenegro/ru/" + path);
    await expect(
      header.getByRole("navigation").getByRole("link", { name: "На главную" }),
    ).toHaveAttribute("href", "/montenegro/ru");
    await expect(sectionMenu(page)).toHaveText(current);
    await sectionMenu(page).click();
    await expect(header.getByRole("link", { name: target })).toHaveAttribute("href", url);
    await expect(header.getByRole("link", { name: current }).locator("svg")).toBeVisible();
  }
});

test("provider support keeps its section across locale changes, reload and home navigation", async ({
  page,
}) => {
  const header = page.getByRole("banner");
  await page.goto("/montenegro/ru/provider/support");
  await header.getByRole("button", { name: "Страна Черногория" }).click();
  await header.getByRole("link", { name: "Сербия" }).click();
  await expect(page).toHaveURL("/serbia/ru/provider/support");
  await page.getByRole("contentinfo").getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL("/serbia/en/provider/support");
  await page.reload();
  await expect(sectionMenu(page, "en")).toHaveText(glossary.translation.forProviders.en);
  await expect(page.locator("main nav a")).toHaveAttribute("href", "/serbia/en/partners");
  await header.getByRole("link", { name: glossary.translation.backHome.en }).click();
  await expect(page).toHaveURL("/serbia/en/partners");
});

test("breadcrumbs identify every page and lead to the localized section home", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  for (const [path, lang, homePage] of [
    ["/montenegro/ru", "ru", "forCustomers"],
    ["/montenegro/ru/partners", "ru", "forProviders"],
    ["/montenegro/en/partners", "en", "forProviders"],
    ["/montenegro/me/partners", "me", "forProviders"],
    ["/montenegro/ru/support", "ru", "forCustomers"],
    ["/montenegro/me/provider/support", "me", "forProviders"],
    ["/montenegro/ru/provider/profile", "ru", "forCustomers"],
    ["/montenegro/en/provider?ref=customer#inbox", "en", "forCustomers"],
    ["/montenegro/me/car-rental/company", "me", "forCustomers"],
    ["/montenegro/ru/account", "ru", "forCustomers"],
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
    await expect(sectionMenu(page, lang)).toHaveText(glossary.translation[homePage][lang]);
    const nav = page.getByRole("navigation", { name: glossary.translation.breadcrumbs[lang] });
    const country = page.locator("[data-country]");
    if (SHOW_PAGE_COUNTRY && path.startsWith("/montenegro/")) {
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
    } else {
      await expect(country).toHaveCount(0);
    }
    const home = nav.getByRole("link", { name: glossary.terms.home[lang], exact: true });
    await expect(home).toHaveAttribute("href", homePath);
    const headerHome = page
      .getByRole("banner")
      .getByRole("link", { name: glossary.translation.backHome[lang], exact: true });
    if (path === homePath) {
      await expect(headerHome).toHaveCount(0);
    } else {
      await expect(headerHome).toHaveAttribute("href", homePath);
      await expect(headerHome.locator("svg[aria-hidden=true]")).toBeVisible();
      await expect(headerHome).not.toHaveAttribute("aria-current", "page");
    }
    await expect(home).toHaveCSS("text-decoration-line", "underline");
    const current = nav.locator('[aria-current="page"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveText(
      path === homePath
        ? glossary.translation[homePage][lang]
        : await page.locator("h1").innerText(),
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
    await home.click();
    await expect(page).toHaveURL(new URL(homePath, page.url()).href);
    await expect(page.locator("h1")).toHaveText(
      homePage === "forCustomers"
        ? glossary.terms["hero.title"][lang]
        : glossary.terms["partners.title"][lang],
    );
  }
});

test("the section home survives language changes, reload and browser history", async ({ page }) => {
  await page.goto("/montenegro/ru/partners/example");
  await page
    .getByRole("banner")
    .getByRole("button", { name: /Русский/ })
    .click();
  await page.getByRole("banner").getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/montenegro\/en\/partners\/example$/);
  const home = page
    .getByRole("navigation", { name: "Breadcrumbs" })
    .getByRole("link", { name: "Home" });
  await expect(home).toHaveAttribute("href", "/montenegro/en/partners");
  await page.reload();
  await home.click();
  await expect(page).toHaveURL(/\/montenegro\/en\/partners$/);
  await chooseSection(page, glossary.translation.forCustomers.en, "en");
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
  await expect(alternatives).toHaveCount(4);
  await expect(page.locator('head link[hreflang="ru-RS"]')).toHaveAttribute(
    "href",
    "https://vezdom.com/serbia/ru/services/cleaning",
  );
  await expect(page.locator('head link[hreflang="en-ME"]')).toHaveAttribute(
    "href",
    "https://vezdom.com/montenegro/en/services/cleaning",
  );
  await page.getByRole("link", { name: "Главная", exact: true }).click();
  await expect(canonical).toHaveAttribute("href", "https://vezdom.com/montenegro/ru");
  await page.goto("/montenegro/ru/sign-in");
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

test("leaving a page cancels pending and open access dialogs", async ({ page, context }) => {
  await context.route(accessModule, async (route) => {
    await page.waitForURL("/montenegro/ru/partners");
    await route.continue();
  });
  await page.goto("/montenegro/ru");
  const requested = context.waitForEvent("request", (req) => accessModule.test(req.url()));
  const loaded = context.waitForEvent("response", (res) => accessModule.test(res.url()));
  await page.getByRole("button", { name: "Регистрация" }).click();
  await requested;
  await chooseSection(page, "Исполнителям");
  await expect(page).toHaveURL("/montenegro/ru/partners");

  await loaded;
  await expect(page.locator("header [role=status]")).toHaveCount(0);
  await page.getByRole("banner").getByRole("button", { name: "Войти" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: "Продолжить с Telegram" })).toBeVisible();
  await expect(dialog.getByRole("switch")).toHaveCount(0);
  await page.goBack();
  await expect(dialog).toHaveCount(0);
});

test("an unavailable lazy access module leaves the rest of the site usable", async ({ page }) => {
  await page.context().route(accessModule, (route) => route.abort());
  await page.goto("/montenegro/ru");
  const trigger = page.getByRole("button", { name: "Регистрация" });
  await trigger.click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "Не удалось загрузить форму",
  );
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await chooseSection(page, "Исполнителям");
  await expect(page.locator("main h1")).toHaveText("Предложите свои услуги");
});

test("a footer transition starts at the top and Back restores scroll", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/montenegro/ru/privacy");
  const link = page.locator('footer a[href$="/partners"]');
  await link.scrollIntoViewIfNeeded();
  const offset = await page.evaluate(() => scrollY);
  expect(offset).toBeGreaterThan(0);
  await link.click();
  await expect(page.locator("main h1")).toHaveText("Предложите свои услуги");
  await expect(page.getByRole("main")).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(offset);
});

test("large Montenegrin text fits the header and footer", async ({ page }) => {
  await page.goto("/montenegro/me");
  await sectionMenu(page, "me").waitFor();
  await page.evaluate(() => document.documentElement.style.setProperty("--body-size", "200%"));
  await page.setViewportSize({ width: 320, height: 820 });
  for (const menu of await page.locator("header button[aria-controls]").all()) {
    await menu.click();
    const options = page.locator('[id="' + (await menu.getAttribute("aria-controls")) + '"]');
    await expect(options).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Escape");
  }
  for (const width of [320, 371, 390, 421, 768, 961, 1081, 1280]) {
    await page.setViewportSize({ width, height: 820 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
});

test("only the Telegram picker shows past accounts and offers another login", async ({ page }) => {
  const source = "/montenegro/ru?ref=switch#top";
  await page.goto(source);
  const header = page.getByRole("banner");
  const open = header.getByRole("button", { name: "Войти", exact: true });
  const exit = header.getByRole("button", { name: "Выйти" });
  const picker = header.getByRole("button", { name: /Сменить аккаунт/ });
  const dialog = page.getByRole("dialog");
  const another = dialog.getByRole("button", { name: "Войти в другой аккаунт" });
  const quick = dialog.getByRole("button", { name: "Продолжить с Telegram" });
  await open.click();
  await quick.click();
  await picker.click();
  await expect(dialog.getByRole("button", { name: /Harry Potter Текущий/ })).toBeDisabled();
  const second = dialog.getByRole("button", { name: "Albus Dumbledore", exact: true });
  await expect(second).toBeEnabled();
  const suspended = dialog.getByRole("button", { name: "Lord Voldemort", exact: true });
  await expect(suspended).toBeEnabled();
  const otherBox = await another.boundingBox();
  const secondBox = await second.boundingBox();
  expect(otherBox).toMatchObject({
    x: secondBox!.x,
    width: secondBox!.width,
    height: secondBox!.height,
  });
  await page.keyboard.press("Escape");
  await expect(picker).toBeFocused();
  await expect(page).toHaveURL(source);
  await picker.press("Enter");
  await suspended.click();
  await expect(page).toHaveURL("/montenegro/ru");
  await expect(picker).toHaveAccessibleName(/Lord Voldemort/);
  await picker.click();
  await expect(dialog.getByRole("button", { name: /Lord Voldemort Текущий/ })).toBeDisabled();
  await another.click();
  await expect(dialog).toHaveAccessibleName("Аккаунт не найден");
  await expect(dialog).toContainText("Severus Snape");
  await expect(dialog.getByRole("switch")).toHaveAccessibleDescription(
    /откроется главная страница/,
  );
  await dialog.getByRole("button", { name: "Выбрать другой аккаунт", exact: true }).click();
  await expect(dialog).not.toContainText("Severus Snape");
  await expect(dialog.getByRole("button", { name: /Lord Voldemort Текущий/ })).toBeDisabled();
  await another.click();
  await dialog
    .getByRole("checkbox", { name: "Я прочитал(а) и принимаю условия использования" })
    .check();
  await dialog.getByRole("button", { name: "Зарегистрироваться", exact: true }).click();
  await expect(picker).toContainText("Severus Snape");
  await picker.click();
  await expect(dialog.getByRole("button", { name: /Severus Snape Текущий/ })).toBeDisabled();
  const rows = dialog
    .getByRole("button")
    .filter({ hasText: /Harry|Albus|Lord|Severus|Войти в другой/ });
  await expect(rows).toHaveText([
    /Severus Snape/,
    /Harry Potter/,
    /Albus Dumbledore/,
    /Lord Voldemort/,
    /Войти в другой/,
  ]);
  await second.click();
  await expect(picker).toContainText("Albus Dumbledore");
  await exit.click();
  await header.getByRole("button", { name: "Регистрация" }).click();
  await expect(quick).toBeVisible();
  await expect(another).toHaveCount(0);
  await page.keyboard.press("Escape");
  for (let i = 0; i < 2; i++) {
    await open.click();
    await dialog.getByLabel("Email", { exact: true }).fill("test@example.com");
    await dialog.getByRole("button", { name: "Продолжить с Email" }).click();
    const code = dialog.getByLabel("Код из письма");
    await expect(code).toHaveValue("");
    await code.fill("123456");
    await code.press("Enter");
    if (i === 0) {
      await dialog
        .getByRole("checkbox", { name: "Я прочитал(а) и принимаю условия использования" })
        .check();
      await dialog.getByRole("button", { name: "Зарегистрироваться", exact: true }).click();
    }
    await expect(header.getByText("test@example.com")).toBeVisible();
    await expect(picker).toHaveCount(0);
    await exit.click();
  }
  await open.click();
  await expect(quick).toBeVisible();
  await expect(another).toHaveCount(0);
  await quick.click();
  await expect(picker).toContainText("Albus Dumbledore");
  await picker.click();
  await expect(dialog.getByText("test@example.com")).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: /Albus Dumbledore Текущий/ })).toBeDisabled();
  await expect(rows).toHaveText([
    /Albus Dumbledore/,
    /Harry Potter/,
    /Lord Voldemort/,
    /Severus Snape/,
    /Войти в другой/,
  ]);
  await dialog.getByRole("button", { name: "Harry Potter", exact: true }).click();
  await expect(picker).toContainText("Harry Potter");
  await expect(page).toHaveURL("/montenegro/ru");
});
