import { test, expect, type Page } from "@playwright/test";
import { glossary } from "../src/shared/i18n/glossary";
import { SESSION_NAME_LIMIT, SHOW_RIGHT_HOME_SEPARATOR } from "../src/shared/config/tuning/layout";
import { chooseSection, sectionMenu } from "./section";

const clickButton = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).click();

// Compare browser-normalized values, including aliases and relative lengths.
function tokenStyle(page: Page, name: string, property = "color") {
  return page.evaluate(
    ([variable, key]) => {
      const probe = document.createElement("span");
      probe.style.setProperty(key, `var(${variable})`);
      document.body.append(probe);
      const value = getComputedStyle(probe).getPropertyValue(key);
      probe.remove();
      return value;
    },
    [name, property] as const,
  );
}
async function scenario(page: Page, key: string, value: string) {
  await clickButton(page, "Сценарии");
  await page.getByLabel(key).selectOption(value);
  await clickButton(page, "Готово");
}

async function openDemoPage(page: Page, path: string) {
  await page.getByRole("link", { name: "Страницы", exact: true }).click();
  await page.locator('main a[href="/montenegro/ru/' + path + '"]').click();
}

test("a selected login scenario survives logout and SPA navigation until reset or reload", async ({
  page,
}) => {
  const path = "/montenegro/ru/dev/mocks";
  await page.goto(path);
  const header = page.getByRole("banner");
  const dialog = page.getByRole("dialog");
  const preset = dialog.getByLabel("Сценарий входа");
  const current = dialog.getByLabel("Текущая сессия");
  const draft = page.getByLabel("Тестовая заявка");
  await expect(draft).toHaveCount(0);
  await clickButton(page, "Сценарии");
  const labelFonts = await dialog
    .locator("label")
    .evaluateAll((labels) => labels.map((label) => getComputedStyle(label).font));
  expect(new Set(labelFonts).size).toBe(1);
  await expect(preset).toHaveValue("auto");
  await expect(preset.locator("option")).toHaveText([
    "По данным аккаунта",
    "Telegram · нет аккаунта VEZDOM",
    "Заказчик",
    "Исполнитель",
    "Исполнитель · без профиля",
    "Исполнитель · на проверке",
    "Исполнитель · приостановлен",
  ]);
  await preset.selectOption("incomplete");
  await expect(current).toHaveValue("guest");
  await clickButton(page, "Готово");
  await expect(draft).toHaveCount(0);
  await expect(header.getByRole("button", { name: "Войти" })).toBeVisible();
  await expect(page.locator('footer a[href$="/provider"]')).toHaveCount(0);
  await clickButton(page, "Войти");
  await clickButton(page, "Продолжить с Telegram");
  await expect(header.getByText("Harry Potter")).toBeVisible();
  await expect(page).toHaveURL(path);
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "Кабинет исполнителя" }),
  ).toHaveAttribute("href", "/montenegro/ru/provider/profile");
  await clickButton(page, "Выйти");
  await clickButton(page, "Сценарии");
  await expect(current).toHaveValue("guest");
  await expect(preset).toHaveValue("incomplete");
  await clickButton(page, "Готово");
  await header.getByRole("link", { name: "VEZDOM" }).click();
  // The URL changes before the showcase commits. A route change closes the previous page's dialog.
  await expect(page.locator("#request h2")).toBeVisible();
  await clickButton(page, "Регистрация");
  await dialog.getByRole("switch").check();
  await dialog.getByRole("checkbox").check();
  await clickButton(page, "Продолжить с Email");
  await dialog.getByLabel("Код из письма").fill("123456");
  await dialog.getByRole("button", { name: "Зарегистрироваться", exact: true }).click();
  await expect(page).toHaveURL("/montenegro/ru/provider/profile");
  await clickButton(page, "Выйти");
  await expect(page).toHaveURL("/montenegro/ru/partners");
  await page.goBack();
  await page.goBack();
  await expect(page).toHaveURL(path);
  await clickButton(page, "Сценарии");
  await expect(preset).toHaveValue("incomplete");
  await clickButton(page, "Сбросить");
  await expect(preset).toHaveValue("auto");
  await preset.selectOption("provider");
  await page.reload();
  await clickButton(page, "Сценарии");
  await expect(current).toHaveValue("guest");
  await expect(preset).toHaveValue("auto");
});

test("the header keeps the request link for customers and links providers to their profile", async ({
  page,
}) => {
  await page.goto("/montenegro/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "provider");
  const header = page.getByRole("banner");
  const footer = page.getByRole("contentinfo");
  const request = header.getByRole("link", { name: "Оформить заявку" });
  const edit = header.getByRole("link", { name: "Редактировать профиль" });
  const home = header.getByRole("navigation").getByRole("link", { name: "На главную" });
  const homeIcon = home.locator("svg[aria-hidden=true]");
  const divider = header.locator("nav > [aria-hidden=true]");
  const accountDivider = header.locator('[data-session] > span[aria-hidden="true"]');
  const left = (node: Element) => node.getBoundingClientRect().left;
  const checkRightHome = async () => {
    if (SHOW_RIGHT_HOME_SEPARATOR) {
      await expect(divider).toBeVisible();
      expect(await divider.evaluate(left)).toBe(await accountDivider.evaluate(left));
    } else {
      await expect(divider).toHaveCount(0);
    }
    const accountIcon = header.locator('[data-session="signedIn"] button:last-child svg');
    expect(await homeIcon.evaluate(left)).toBe(await accountIcon.evaluate(left));
  };
  await checkRightHome();
  await footer.getByRole("link", { name: "Заказчикам", exact: true }).click();
  await expect(request).toHaveAttribute("href", "/montenegro/ru/account/request");
  await expect(divider).toHaveCount(0);
  const original = await request.elementHandle();
  await footer.getByRole("link", { name: "Кабинет заказчика" }).click();
  await expect(page).toHaveURL("/montenegro/ru/account");
  await expect(home).toHaveAttribute("href", "/montenegro/ru");
  await expect(homeIcon).toBeVisible();
  await checkRightHome();
  await expect(request).toHaveAttribute("href", "/montenegro/ru/account/request");
  await expect(header.getByRole("status")).toHaveCount(0);
  expect(await request.evaluate((node, previous) => node === previous, original)).toBe(true);
  await expect(edit).toHaveCount(0);
  await footer.getByRole("link", { name: "Кабинет исполнителя" }).click();
  await expect(request).toHaveCount(0);
  await expect(edit).toHaveAttribute("href", "/montenegro/ru/provider/profile");
  await expect(edit).toHaveText("Редактировать");
  await expect(header.getByRole("status")).toHaveText("Профиль: Подтверждён");
  const section = sectionMenu(page);
  await expect(home).toHaveAttribute("href", "/montenegro/ru/partners");
  expect(await divider.evaluate(left)).toBe(
    await section.evaluate(
      (node) => node.parentElement!.previousElementSibling!.getBoundingClientRect().left,
    ),
  );
  await expect(homeIcon).toBeVisible();
  const iconMetrics = (node: Element) => {
    const { left, width, height } = node.getBoundingClientRect();
    return { left, width, height };
  };
  expect(await homeIcon.evaluate(iconMetrics)).toEqual(
    await section.locator("svg").first().evaluate(iconMetrics),
  );
  const sectionText = section.getByText("Исполнителям", { exact: true });
  const homeText = home.getByText("На главную", { exact: true });
  expect(await homeText.evaluate(left)).toBe(await sectionText.evaluate(left));
  const controlStyle = (node: Element) => {
    const style = getComputedStyle(node);
    return {
      font: style.font,
      icon: node.querySelector("svg")?.getBoundingClientRect().width,
      padding: style.padding,
      gap: style.columnGap,
    };
  };
  await page.evaluate(() => document.fonts.ready);
  expect(await edit.evaluate(controlStyle)).toEqual(await section.evaluate(controlStyle));
  const accountSwitch = header.getByRole("button", { name: /^Сменить аккаунт/ });
  const rightEdge = (node: Element) => node.getBoundingClientRect().right;
  expect(await edit.evaluate(rightEdge)).toBeCloseTo(await accountSwitch.evaluate(rightEdge), 0);
  await expect(edit).toHaveCSS("text-decoration-line", "none");
  await edit.hover();
  await expect(edit).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(edit).toHaveCSS("text-decoration-line", "underline");
  await edit.focus();
  await expect(edit).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/montenegro/ru/provider/profile");
  await expect(edit).toBeVisible();
  await expect(header.getByRole("status")).toHaveText("Профиль: Подтверждён");
  await page.goBack();
  await expect(edit).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(divider).toBeHidden();
  await expect(homeIcon).toBeVisible();
  await home.click();
  await expect(page).toHaveURL("/montenegro/ru/partners");
});

test("the first anchor scrolls smoothly after each return from the cabinet", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/montenegro/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "customer");
  const header = page.getByRole("banner");
  for (let round = 0; round < 2; round++) {
    await header.getByRole("link", { name: "Личный кабинет" }).click();
    await header.getByRole("link", { name: "На главную" }).click();
    await page.locator("#services").waitFor();
    await page.evaluate(() => document.fonts.ready);
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    const firstScroll = page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          window.addEventListener("scroll", () => resolve(scrollY), { once: true });
        }),
    );
    await header.locator('a[href="#services"]').click();
    const first = await firstScroll;
    await expect(page.locator("#services h2")).toBeInViewport();
    expect(first).toBeGreaterThan(0);
    expect(first).toBeLessThan(await page.evaluate(() => scrollY));
    await header.locator('a[href="#about"]').click();
    await expect(page.locator("#about h2")).toBeInViewport();
  }
});

test("the customer cabinet opens the shared request form on its own private page", async ({
  page,
}) => {
  await page.goto("/serbia/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "customer");
  const header = page.getByRole("banner");
  await header.getByRole("link", { name: "Личный кабинет" }).click();
  const action = header.getByRole("link", { name: "Оформить заявку" });
  await action.press("Enter");
  await expect(page).toHaveURL("/serbia/ru/account/request");
  await expect(action).toHaveCount(0);
  await expect(page.locator("main h1")).toHaveText("Оформить заявку");
  await expect(
    page
      .getByRole("form", { name: "Форма заявки" })
      .getByRole("button", { name: "Отправить", exact: true }),
  ).toBeEnabled();
  await expect(page.locator("#questions, #services")).toHaveCount(0);
  await expect(page.getByRole("main").getByRole("link", { name: "Главная" })).toHaveAttribute(
    "href",
    "/serbia/ru",
  );
  await page.goBack();
  await expect(page).toHaveURL("/serbia/ru/account");
  await action.click();
  await expect(page).toHaveURL("/serbia/ru/account/request");
  await header.getByRole("button", { name: "Язык Русский" }).click();
  await header.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL("/serbia/en/account/request");
  await expect(page.locator("main h1")).toHaveText("Submit a request");
  await header.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page).toHaveURL("/serbia/en");
});

test("the session controls keep their position and typography across page layouts", async ({
  page,
}) => {
  await page.goto("/montenegro/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "provider");
  const header = page.getByRole("banner");
  const session = header.locator('[data-session="signedIn"]');
  const measure = () =>
    session.evaluate((root) => {
      const metrics = (node: Element) => {
        const { x, y, width, height } = node.getBoundingClientRect();
        return { x, y, width, height, font: getComputedStyle(node).font };
      };
      return {
        menu: metrics(root.previousElementSibling!),
        logout: metrics(root.querySelector("button")!),
        divider: metrics(root.querySelector(":scope > span")!),
        icon: metrics(root.querySelector("button:last-child svg")!),
        name: metrics(root.querySelector("[dir=auto]")!),
      };
    });
  await page.evaluate(() => document.fonts.ready);
  const widths = [320, 390, 480, 768, 905, 1040, 1104, 1280];
  const capture = async () => {
    const layouts = [];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      const layout = await measure();
      expect(layout.icon.x + layout.icon.width).toBeLessThan(layout.name.x);
      layouts.push({ width, ...layout });
    }
    return layouts;
  };
  const footer = page.getByRole("contentinfo");
  await header.getByRole("link", { name: "VEZDOM" }).click();
  await expect(page).toHaveURL("/montenegro/ru");
  const home = await capture();
  for (const cabinet of ["Кабинет заказчика", "Кабинет исполнителя"]) {
    await header.getByRole("button", { name: "Личный кабинет" }).click();
    await header.getByRole("link", { name: cabinet }).click();
    await expect(page.locator("main h1")).toHaveText(cabinet);
    expect(await capture(), cabinet).toEqual(home);
  }
  await header.getByRole("link", { name: "Редактировать профиль" }).click();
  await expect(page).toHaveURL("/montenegro/ru/provider/profile");
  expect(await capture()).toEqual(home);
  for (const path of ["partners", "provider/privacy"]) {
    await footer.locator(`a[href="/montenegro/ru/${path}"]`).click();
    await expect(page).toHaveURL("/montenegro/ru/" + path);
    expect(await capture(), path).toEqual(home);
  }
});

test("the profile indicator follows the active Telegram account and locale at compact widths", async ({
  page,
}) => {
  await page.goto("/montenegro/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "pending");
  await scenario(page, "Текущая сессия", "suspended");
  await openDemoPage(page, "provider");
  const header = page.getByRole("banner");
  const status = header.getByRole("status");
  const light = status.locator('[aria-hidden="true"]');
  const edit = header.getByRole("link", { name: "Редактировать профиль" });
  const contactLabel = "Связаться с поддержкой";
  const contact = header.getByRole("link", { name: contactLabel });
  const trigger = status.getByRole("button");
  const supportPath = "/montenegro/ru/provider/support";
  const checkSupportAndReturn = async () => {
    await expect(page).toHaveURL(supportPath);
    await expect(page.getByRole("main").locator("h1")).toHaveText(contactLabel);
    await expect(sectionMenu(page)).toHaveText("Исполнителям");
    await expect(header.getByRole("link", { name: "На главную" })).toHaveAttribute(
      "href",
      "/montenegro/ru/partners",
    );
    await expect(page.locator("main nav a")).toHaveAttribute("href", "/montenegro/ru/partners");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    await page.goBack();
    await expect(page).toHaveURL("/montenegro/ru/provider");
    await expect(trigger).toBeVisible();
    await expect(page.locator("dialog[open]")).toHaveCount(0);
  };
  const checkHelp = async (label: string) => {
    await expect(trigger).toHaveAccessibleName(label);
    await trigger.focus();
    await page.keyboard.press("Enter");
    const help = page.getByRole("dialog", { name: "Профиль", exact: true });
    await expect(help.locator("dt")).toHaveText([
      "Подтверждён",
      "На проверке",
      "Не заполнен",
      "Приостановлен",
    ]);
    await expect(help.locator("dd")).toHaveCount(4);
    expect(await help.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
    await expect(help.getByRole("link", { name: contactLabel })).toHaveAttribute(
      "href",
      supportPath,
    );
    await page.keyboard.press("Escape");
    await expect(help).toHaveCount(0);
    await expect(trigger).toBeFocused();
  };
  const checkAlignment = async () => {
    const accountDivider = header.locator('[data-session="signedIn"] > span[aria-hidden="true"]');
    const profileDivider = header.locator('[role="status"] + span[aria-hidden="true"]');
    const left = (node: Element) => node.getBoundingClientRect().left;
    const account = await accountDivider.evaluate(left);
    const divider = await profileDivider.evaluate(left);
    const switchButton = header.locator('[data-session="signedIn"] button:last-child');
    const switchIcon = switchButton.locator("svg");
    const profileIcon = header.locator('[role="status"] + span + :is(a, button) svg');
    const icon = await profileIcon.evaluate(left);
    const accountIcon = await switchIcon.evaluate(left);
    if (await contact.getByText(contactLabel).isVisible()) {
      expect(divider).toBeLessThanOrEqual(account);
      const right = (node: Element) => node.getBoundingClientRect().right;
      const height = (node: Element) => node.getBoundingClientRect().height;
      expect(await contact.evaluate(right)).toBeCloseTo(await switchButton.evaluate(right), 1);
      expect(await contact.evaluate(height)).toBe(await switchButton.evaluate(height));
    } else {
      expect(divider).toBeCloseTo(account, 1);
    }
    expect(icon - divider).toBeCloseTo(accountIcon - account, 1);
    // Measure the actual text, since a fixed-width wrapper can mask a varying gap.
    const textEnd = await status.evaluate((node) => {
      const range = document.createRange();
      range.selectNodeContents(node.querySelector("button")!);
      return range.getBoundingClientRect().right;
    });
    const dividerEnd = await profileDivider.evaluate((node) => node.getBoundingClientRect().right);
    expect(divider - textEnd).toBeCloseTo(icon - dividerEnd, 1);
    const logoRight = await header
      .getByRole("link", { name: "VEZDOM" })
      .evaluate((node) => node.getBoundingClientRect().right);
    const profile = await status.evaluate(left);
    expect(profile).toBeGreaterThan(logoRight);
    return { account, accountIcon };
  };
  await expect(status).toHaveText("Профиль: Приостановлен");
  await expect(light).toHaveCSS("color", await tokenStyle(page, "--error"));
  await expect(edit).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);
  const desktop = { width: 1280, height: 780 };
  await page.setViewportSize(desktop);
  const initial = await checkAlignment();
  await status.getByText("Профиль:", { exact: true }).click();
  await light.click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(trigger).toHaveCSS("text-decoration-line", "none");
  await trigger.hover();
  await expect(trigger).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(trigger).toHaveCSS("text-decoration-line", "underline");
  await expect(trigger).toHaveCSS("text-decoration-style", "solid");
  await checkHelp("Приостановлен");
  await trigger.click();
  await page.getByRole("dialog").getByRole("link", { name: contactLabel }).press("Enter");
  await checkSupportAndReturn();
  await contact.click();
  await checkSupportAndReturn();
  for (const width of [690, 625, 600, 530, 465, 390, 320]) {
    await page.setViewportSize({ width, height: 780 });
    await checkAlignment();
    await expect(contact).toBeInViewport({ ratio: 1 });
    await expect(status).toBeInViewport({ ratio: 1 });
    expect(await header.evaluate((node) => node.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await expect(contact.getByText(contactLabel)).toBeHidden();
  await checkHelp("Приостановлен");
  await contact.click();
  await checkSupportAndReturn();
  const compact = await checkAlignment();
  await header.getByRole("button", { name: /Сменить аккаунт/ }).click();
  await clickButton(page, "Иван Петров");
  await expect(page).toHaveURL("/montenegro/ru");
  await page.getByRole("contentinfo").getByRole("link", { name: "Кабинет исполнителя" }).click();
  await expect(status).toHaveText("Профиль: На проверке");
  await checkHelp("На проверке");
  await expect(contact).toHaveCount(0);
  await expect(edit).toBeVisible();
  await expect(edit.getByText("Редактировать")).toBeHidden();
  expect(await checkAlignment()).toEqual(compact);
  await page.setViewportSize(desktop);
  expect(await checkAlignment()).toEqual(initial);
  await expect(light).toHaveCSS("color", await tokenStyle(page, "--secondary"));
  await clickButton(page, "Сменить аккаунт · Иван Петров");
  await clickButton(page, "Albus Dumbledore");
  await expect(page).toHaveURL("/montenegro/ru");
  await page.getByRole("contentinfo").getByRole("link", { name: "Кабинет исполнителя" }).click();
  await expect(status).toHaveText("Профиль: Подтверждён");
  await checkHelp("Подтверждён");
  expect(await checkAlignment()).toEqual(initial);
  await expect(light).toHaveCSS("color", await tokenStyle(page, "--primary"));
  await expect(edit).toHaveAttribute("href", "/montenegro/ru/provider/profile");
  const footer = page.getByRole("contentinfo");
  await footer.getByRole("link", { name: "English" }).click();
  await expect(status).toHaveText("Profile: Verified");
  await page.setViewportSize({ width: 736, height: 780 });
  await checkAlignment();
  await footer.getByRole("link", { name: "Crnogorski" }).click();
  await expect(status).toHaveText("Profil: Potvrđen");
  await page.setViewportSize({ width: 320, height: 780 });
  await checkAlignment();
  await header.getByRole("link", { name: "Uredite profil" }).click();
  await expect(page).toHaveURL("/montenegro/me/provider/profile");
  await expect(status).toHaveText("Profil: Potvrđen");
});

test("an incomplete provider gets the form via links and the showcase for a stale history entry", async ({
  page,
}) => {
  await page.goto("/montenegro/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "incomplete");
  const footer = page.getByRole("contentinfo");
  const providerLink = footer.getByRole("link", { name: "Кабинет исполнителя" });
  await expect(providerLink).toHaveAttribute("href", "/montenegro/ru/provider/profile");
  await providerLink.click();
  await expect(page.locator("main > h1")).toHaveText("Профиль исполнителя");
  await clickButton(page, "Сменить аккаунт · Harry Potter");
  await clickButton(page, "Albus Dumbledore");
  await expect(page).toHaveURL("/montenegro/ru");
  await providerLink.click();
  await expect(page.locator("main > h1")).toHaveText("Кабинет исполнителя");
  await footer.getByRole("link", { name: "Кабинет заказчика" }).click();
  await clickButton(page, "Сменить аккаунт · Albus Dumbledore");
  await clickButton(page, "Harry Potter");
  await expect(page).toHaveURL("/montenegro/ru");
  await expect(providerLink).toHaveAttribute("href", "/montenegro/ru/provider/profile");
  await page.goBack();
  await expect(page).toHaveURL("/montenegro/ru/partners");
  await expect(page.locator("main h1")).toHaveText("Предложите свои услуги");
  await expect(
    page.getByRole("banner").getByRole("link", { name: "Редактировать профиль" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("main").getByRole("link", { name: "Главная", exact: true }),
  ).toHaveAttribute("href", "/montenegro/ru/partners");
  await page.goForward();
  await expect(page).toHaveURL("/montenegro/ru");
  await page.goBack();
  await expect(page).toHaveURL("/montenegro/ru/partners");
  expect((await page.reload())?.status()).toBe(200);
});

test("a previously opened cabinet recovers on reload, but a fresh direct URL stays hidden", async ({
  page,
}) => {
  await page.goto("/serbia/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "provider");
  const provider = "/serbia/ru/provider";
  await page.getByRole("contentinfo").getByRole("link", { name: "Кабинет исполнителя" }).click();
  await expect(page.locator("main > h1")).toHaveText("Кабинет исполнителя");
  await page.reload();
  await expect(page).toHaveURL("/serbia/ru/partners");
  await expect(page.locator("main h1")).toHaveText("Предложите свои услуги");
  await expect(page.getByRole("main")).not.toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("header :focus-visible")).toHaveCount(1);
  expect((await page.reload())?.status()).toBe(200);
  expect((await page.goto(provider))?.status()).toBe(404);
  await expect(page.locator("main > h1")).toHaveText("404 · Страница не найдена");
  expect((await page.reload())?.status()).toBe(404);
  await expect(page.locator("main > h1")).toHaveText("404 · Страница не найдена");
  await clickButton(page, "Страна Сербия");
  await page.getByRole("banner").getByRole("link", { name: "Черногория" }).click();
  await expect(page).toHaveURL("/montenegro/ru/provider");
  await expect(page.locator("main > h1")).toHaveText("404 · Страница не найдена");
});

test("switching Telegram users opens the customer showcase in the current country and language", async ({
  page,
}) => {
  await page.goto("/serbia/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "provider");
  const footer = page.getByRole("contentinfo");
  await footer.getByRole("link", { name: "Кабинет исполнителя" }).click();
  await footer.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL("/serbia/en/provider");
  await page
    .getByRole("banner")
    .getByRole("button", { name: /Albus Dumbledore/ })
    .click();
  await clickButton(page, "Harry Potter");
  await expect(page).toHaveURL("/serbia/en");
  await page.goBack();
  await expect(page).toHaveURL("/serbia/ru/partners");
  await expect(page.locator("main h1")).toHaveText("Предложите свои услуги");
  await clickButton(page, "Сменить аккаунт · Harry Potter");
  await clickButton(page, "Albus Dumbledore");
  await expect(page).toHaveURL("/serbia/ru");
  await footer.getByRole("link", { name: "Кабинет исполнителя" }).click();
  await expect(page.locator("main > h1")).toHaveText("Кабинет исполнителя");
});

test("switching accounts replaces the profile editor with the customer showcase", async ({
  page,
}) => {
  await page.goto("/montenegro/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "provider");
  await openDemoPage(page, "provider");
  await page.getByRole("link", { name: "Редактировать профиль" }).click();
  await expect(page).toHaveURL("/montenegro/ru/provider/profile");
  await clickButton(page, "Сменить аккаунт · Albus Dumbledore");
  await clickButton(page, "Harry Potter");
  await expect(page).toHaveURL("/montenegro/ru");
  await expect(sectionMenu(page)).toHaveText("Заказчикам");
  await page.goBack();
  await expect(page).toHaveURL("/montenegro/ru/partners");
  await page.goForward();
  await expect(page).toHaveURL("/montenegro/ru");
  await clickButton(page, "Выйти");
  await expect(page).toHaveURL("/montenegro/ru");
  await expect(page.locator("#request")).toBeVisible();
});

test("a returning provider keeps the existing profile and source URL on registration", async ({
  page,
}) => {
  await page.goto("/montenegro/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "provider");
  await clickButton(page, "Выйти");
  await clickButton(page, "Регистрация");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("switch").check();
  await dialog.getByRole("checkbox").check();
  await dialog.getByRole("button", { name: "Продолжить с Telegram" }).click();
  await expect(page.getByRole("banner").getByText("Albus Dumbledore")).toBeVisible();
  await expect(page).toHaveURL("/montenegro/ru/dev/mocks");
});

test("mock profile follows SPA links to a standalone page and back", async ({ page }) => {
  await page.goto("/montenegro/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "provider");
  await page.getByRole("link", { name: "Страницы", exact: true }).click();
  await page
    .getByRole("link", { name: "Кабинет исполнителя · /montenegro/ru/provider", exact: true })
    .click();
  await expect(page.getByRole("navigation", { name: "Разработка" })).toHaveCount(0);
  const header = page.getByRole("banner");
  await expect(header.getByText("Albus Dumbledore")).toBeVisible();
  await expect(
    header.getByRole("button", { name: "Сменить аккаунт · Albus Dumbledore" }),
  ).toHaveAttribute("aria-haspopup", "dialog");
  await expect(header.getByRole("link", { name: /Albus Dumbledore|Кабинет/ })).toHaveCount(0);
  await expect(page).toHaveURL(/\/montenegro\/ru\/provider$/);
  await expect(page.locator("h1")).toHaveText("Кабинет исполнителя");
  const home = page
    .getByRole("navigation", { name: "Навигационная цепочка" })
    .getByRole("link", { name: "Главная" });
  await expect(home).toHaveAttribute("href", "/montenegro/ru/partners");
  await page.goBack();
  await expect(home).toHaveAttribute("href", "/montenegro/ru");
  await expect(page.getByText("Albus Dumbledore")).toBeVisible();
});

test("mock data, error, role switch and reset stay in the browser", async ({ page }) => {
  const failures: string[] = [];
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("response", (response) => {
    if (new URL(response.url()).pathname.startsWith("/api/") && !response.fromServiceWorker())
      failures.push(response.url());
  });
  await page.goto("/montenegro/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "customer");
  await expect(page.getByText("Harry Potter")).toBeVisible();
  const city = page.getByLabel("Город");
  await expect(city).toHaveAttribute("placeholder", "Например, Будва, Бечичи");
  await expect(city).toHaveValue("");
  await city.fill("  Подгорица  ");
  await page.getByLabel("Тестовая заявка").fill("Собрать тестовый стол");
  await clickButton(page, "Добавить");
  await expect(page.locator("pre")).toContainText("Собрать тестовый стол");
  await expect(page.locator("pre")).toContainText('"city": "Подгорица"');
  await expect(city).toHaveValue("");
  await scenario(page, "Ответ API", "error");
  await expect(page.getByRole("alert")).toContainText("500");
  await scenario(page, "Ответ API", "normal");
  await scenario(page, "Текущая сессия", "suspended");
  await expect(page.locator("pre")).not.toContainText("Собрать тестовый стол");
  await page.getByLabel("Источник").selectOption("session");
  await expect(page.locator("pre")).toContainText("/montenegro/ru/provider");
  await page.getByLabel("Источник").selectOption("companies");
  await expect(page.locator("pre")).toContainText("Adria Rent");
  await page.getByLabel("Источник").selectOption("bookings");
  await expect(page.locator("pre")).toContainText("City Compact");
  await expect(
    page.getByRole("banner").getByRole("button", { name: /Lord Voldemort/ }),
  ).toBeVisible();
  await clickButton(page, "Выйти");
  await expect(page.getByRole("button", { name: "Войти" })).toBeVisible();
  await clickButton(page, "Сценарии");
  await clickButton(page, "Сбросить");
  await clickButton(page, "Готово");
  await scenario(page, "Текущая сессия", "customer");
  await page.getByLabel("Источник").selectOption("requests");
  await expect(page.locator("pre")).toContainText("DEMO-101");
  await expect(page.locator("pre")).not.toContainText("Собрать тестовый стол");
  expect(failures).toEqual([]);
});

test("a guest cannot preview private requests even in long list mode", async ({ page }) => {
  await page.goto("/montenegro/ru/dev/mocks");
  const prompt = page.getByText(/Чтобы создавать и просматривать заявки/);
  await expect(prompt).toBeVisible();
  await scenario(page, "Ответ API", "many");
  await expect(prompt).toBeVisible();
  await expect(page.locator("pre")).toHaveCount(0);
  await page.getByLabel("Источник").selectOption("bookings");
  await expect(page.locator("pre")).toContainText("City Compact");
  await expect(page.locator("pre")).toContainText("BULK-30");
  await scenario(page, "Ответ API", "normal");
  await expect(page.getByText("Нет данных")).toBeVisible();
  await page.getByLabel("Источник").selectOption("requests");
  await expect(prompt).toBeVisible();
});

test("mobile pages, fields, modal and keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/montenegro/ru/dev/mocks");
  await expect(page.getByRole("button", { name: "Войти" })).toBeVisible();
  await scenario(page, "Текущая сессия", "suspended");
  const switcher = page.getByRole("banner").getByRole("button", { name: /Lord Voldemort/ });
  await expect(switcher).toBeVisible();
  const fullName = "Lord Voldemort";
  const visible =
    fullName.length > SESSION_NAME_LIMIT
      ? fullName.slice(0, SESSION_NAME_LIMIT).trimEnd() + "…"
      : fullName;
  await expect(switcher.getByTitle(fullName)).toHaveText(visible);
  await switcher.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Lord Voldemort")).toBeVisible();
  await page.keyboard.press("Escape");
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
  await page.goto("/montenegro/ru");
  await page.getByRole("link", { name: "UI-компоненты" }).click();
  await expect(page).toHaveURL(/\/montenegro\/ru\/dev\/ui$/);
  await page.getByLabel("Без звонка").check();
  await page.getByLabel("Завтра").check();
  await expect(page.getByLabel("Сегодня")).not.toBeChecked();
  await page.getByText("Где проверить статус?").click();
  const gallery = page.getByRole("main");
  await expect(gallery.getByText("Личный кабинет", { exact: true })).toBeVisible();
  await expect(gallery.getByRole("link", { name: "Личный кабинет" })).toHaveCount(0);
  await clickButton(page, "Разделы");
  await page.getByRole("main").getByRole("link", { name: "Прокат авто" }).click();
  await expect(page).toHaveURL(/\/montenegro\/ru\/car-rental$/);
});

test("accordion exclusivity, dialog dismissal and channel selection", async ({ page }) => {
  await page.goto("/montenegro/ru/dev/ui");
  const question = page.getByText("Как оставить заявку?");
  await question.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/Выберите услугу/)).toBeVisible();
  await page.getByText("Где проверить статус?").click();
  await expect(page.getByText(/Выберите услугу/)).toBeHidden();
  await clickButton(page, "Свернуть всё");
  await expect(question).toBeFocused();
  await expect(page.locator("main details[open]")).toHaveCount(0);
  await clickButton(page, "Выбрать всё");
  await clickButton(page, "Открыть окно");
  await expect(page.getByRole("dialog")).toContainText("каналов уведомлений — 2");
  await clickButton(page, "Закрыть");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await clickButton(page, "Снять выбор");
  await clickButton(page, "Открыть окно");
  await expect(page.getByRole("dialog")).toContainText("каналов уведомлений — 0");
  await page.mouse.click(2, 2);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Открыть окно" })).toBeFocused();
});

test("language switches update visible and accessible text without resetting controls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/montenegro/ru/dev/ui");
  await expect(page.getByLabel("Город")).toHaveValue("");
  await expect(page.getByLabel("Город").locator("option:checked")).toHaveText(
    "Например, Будва, Бечичи",
  );
  await page.getByLabel("Имя", { exact: true }).fill("Иван");
  await page.getByLabel("Город").selectOption("Kotor");
  await page.getByLabel("Telegram").check();
  await page.getByLabel("Завтра").check();
  for (const sample of [
    {
      language: "English",
      heading: "Components",
      name: "Name",
      city: "City",
      cityPlaceholder: "For example, Budva, Bečići",
      tomorrow: "Tomorrow",
      open: "Open dialog",
      close: "Close",
      summary: "Selected notification channels — 2.",
    },
    {
      language: "Crnogorski",
      heading: "Komponente",
      name: "Ime",
      city: "Grad",
      cityPlaceholder: "Na primjer, Budva, Bečići",
      tomorrow: "Sjutra",
      open: "Otvori dijalog",
      close: "Zatvori",
      summary: "Broj izabranih kanala za obavještenja — 2.",
    },
    {
      language: "Русский",
      heading: "Компоненты",
      name: "Имя",
      city: "Город",
      cityPlaceholder: "Например, Будва, Бечичи",
      tomorrow: "Завтра",
      open: "Открыть окно",
      close: "Закрыть",
      summary: "Выбрано каналов уведомлений — 2.",
    },
  ]) {
    await page.getByRole("banner").getByRole("button").first().click();
    await page.getByRole("banner").getByRole("link", { name: sample.language }).click();
    await expect(page.locator("h1")).toHaveText(sample.heading);
    await expect(page.getByLabel(sample.name, { exact: true })).toHaveValue("Иван");
    await expect(page.getByLabel(sample.city)).toHaveValue("Kotor");
    await expect(page.getByLabel(sample.city).locator('option[value=""]')).toHaveText(
      sample.cityPlaceholder,
    );
    await expect(page.getByLabel(sample.tomorrow)).toBeChecked();
    await clickButton(page, sample.open);
    await expect(page.getByRole("dialog")).toContainText(sample.summary);
    await clickButton(page, sample.close);
    await expect(page.getByRole("button", { name: sample.open })).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  }
});

test("mock profiles and API response labels follow the route language", async ({ page }) => {
  await page.goto("/montenegro/en/dev/mocks");
  await clickButton(page, "Scenarios");
  await page.getByLabel("Sign-in scenario").selectOption("customer");
  await page.getByLabel("Current session", { exact: true }).selectOption("provider");
  await page.getByLabel("Another Telegram account").selectOption("registered");
  await page.getByLabel("API response for data").selectOption("empty");
  await clickButton(page, "Done");
  await expect(page.getByText("No data")).toBeVisible();
  await page.getByRole("button", { name: /Language English/ }).click();
  await page.getByRole("banner").getByRole("link", { name: "Crnogorski" }).click();
  await expect(page.getByText("Nema podataka")).toBeVisible();
  const main = page.getByRole("main");
  await expect(main.locator("strong")).toHaveText(["Izvođač", "Naručilac", "Postoji VEZDOM nalog"]);
  await expect(main.getByText(/Prazna lista ·/)).toBeVisible();
  await expect(page.getByText("Albus Dumbledore")).toBeVisible();
});

test("application classes override library styles even when loaded first", async ({ page }) => {
  await page.goto("/montenegro/ru/dev/ui");
  const button = page.getByRole("button", { name: "Открыть окно" });
  await expect(button).toBeVisible();
  await button.evaluate((element) => {
    const sheet = document.createElement("style");
    sheet.textContent = ".customButton {background-color: rgb(1, 2, 3);}";
    document.head.prepend(sheet);
    element.classList.add("customButton");
  });
  await button.hover();
  await expect(button).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(button).toHaveCSS("min-height", await tokenStyle(page, "--control", "min-height"));
});

test("mobile audience switch keeps the active account and fits next to a long name", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/montenegro/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "suspended");
  const account = page.getByRole("banner").getByRole("button", { name: /Lord Voldemort/ });
  await expect(account).toBeVisible();
  await page.getByRole("banner").getByRole("link", { name: "VEZDOM", exact: true }).click();
  for (const label of ["Исполнителям", "Заказчикам"]) {
    await chooseSection(page, label);
    await expect(page.locator("main h1")).toHaveText(
      glossary.terms[label === "Заказчикам" ? "hero.title" : "partners.title"].ru,
    );
    await expect(account).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  }
});

test("switches button style modules in place without losing focus, state or native semantics", async ({
  page,
}) => {
  await page.goto("/montenegro/ru/dev/ui");
  const toggle = page.getByRole("button", { name: /^(Отключить|Включить) поля$/ });
  const city = page.getByLabel("Город");
  await city.selectOption("Kotor");
  await expect(toggle).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  const original = await toggle.elementHandle();
  await toggle.focus();
  await page.keyboard.press("Space");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveCSS("background-color", await tokenStyle(page, "--error"));
  await expect(city).toBeDisabled();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(city).toBeEnabled();
  await expect(city).toHaveValue("Kotor");
  expect(await original?.evaluate((node) => node === document.activeElement)).toBe(true);
  await expect(page.getByRole("button", { name: "Недоступно" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Загрузка" })).toHaveAttribute("aria-busy", "true");
});

test("button and link appearances can be swapped without swapping their behavior", async ({
  page,
}) => {
  await page.goto("/montenegro/ru/dev/ui");
  const action = page.getByRole("button", { name: "Выбрать всё" });
  await expect(action).toHaveCSS("padding", "0px");
  await expect(action).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await action.hover();
  await expect(action).toHaveCSS("text-decoration-line", "underline");
  await action.click();
  await expect(page.getByLabel("Telegram")).toBeChecked();
  const home = page.getByRole("main").getByRole("link", { name: "На главную" });
  await expect(home).toHaveAttribute("href", "/montenegro/ru");
  await expect(home).toHaveCSS("background-color", await tokenStyle(page, "--primary"));
  await expect(home).toHaveCSS("min-height", await tokenStyle(page, "--control", "min-height"));
  await home.hover();
  await expect(home).toHaveCSS("background-color", await tokenStyle(page, "--button-hover"));
  await expect(home).toHaveCSS("text-decoration-line", "none");
  await home.click();
  await expect(page).toHaveURL(/\/montenegro\/ru$/);
});

test("the same example inherits its home from each showcase", async ({ page }) => {
  const sample = page.getByRole("main").getByRole("link", { name: "Пример страницы" });
  const crumbs = page.getByRole("navigation", { name: "Навигационная цепочка" });
  for (const [path, heading] of [
    ["/montenegro/ru", "Заказчикам"],
    ["/montenegro/ru/partners", "Исполнителям"],
  ] as const) {
    await page.goto(path + "/example");
    await expect(page.locator("main > h1")).toHaveText("Пример страницы");
    await expect(crumbs.locator("li")).toHaveText(["Главная/", "Пример страницы"]);
    await expect(sectionMenu(page)).toHaveText(heading);
    const home = crumbs.getByRole("link", { name: "Главная" });
    await expect(home).toHaveAttribute("href", path);
    await page.reload();
    await home.click();
    await expect(page).toHaveURL(new URL(path, page.url()).href);
    await expect(crumbs.locator('[aria-current="page"]')).toHaveText(heading);
    await expect(sample).toHaveCount(0);
  }
});

test("city examples are translated independently of user input and mock defaults", async ({
  page,
}) => {
  await page.goto("/montenegro/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "customer");
  await page.getByLabel("Город").fill("Bar");
  await page
    .getByRole("banner")
    .getByRole("button", { name: /Русский/ })
    .click();
  await page.getByRole("banner").getByRole("link", { name: "English" }).click();
  const city = page.getByLabel("City");
  await expect(city).toHaveAttribute("placeholder", "For example, Budva, Bečići");
  await expect(city).toHaveValue("Bar");
  await city.clear();
  await page.getByLabel("Test request").fill("Test city fallback");
  await clickButton(page, "Add");
  await expect(page.locator("pre")).toContainText('"city": "Budva"');
  await expect(page.locator("pre")).not.toContainText("For example");
});

test("provider status changes the action preview and logout closes the protected screen", async ({
  page,
}) => {
  await page.goto("/montenegro/ru/dev");
  const providers = page.getByRole("listitem").filter({ hasText: "/montenegro/ru/partners" });
  await expect(providers).toContainText("Стать исполнителем");
  await page.goto("/montenegro/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "pending");
  await expect(page.getByRole("banner").getByText("Иван Петров")).toBeVisible();
  await page.getByRole("link", { name: "Страницы", exact: true }).click();
  await expect(providers).toBeVisible();
  await expect(providers).not.toContainText("Стать исполнителем");
  await page
    .getByRole("link", { name: "Кабинет исполнителя · /montenegro/ru/provider", exact: true })
    .click();
  await expect(page.locator("main > h1")).toHaveText("Кабинет исполнителя");
  await expect(page.locator("main [role=status]")).toHaveCount(0);
  await clickButton(page, "Выйти");
  await expect(page.getByRole("button", { name: "Войти" })).toBeVisible();
  await expect(page).toHaveURL("/montenegro/ru/partners");
  await expect(page.locator("main h1")).toHaveText("Предложите свои услуги");
  await expect(page.getByRole("link", { name: "Главная", exact: true })).toHaveAttribute(
    "href",
    "/montenegro/ru/partners",
  );
});

test("requests require personal sign-in and stay private on account switch", async ({ page }) => {
  await page.goto("/montenegro/ru/account");
  await expect(page.locator("main h1")).toHaveText("404 · Страница не найдена");
  await page.goto("/montenegro/ru/dev/mocks");
  // The page mounts after MSW starts. Absence checks alone can pass before the first render.
  await expect(page.getByRole("button", { name: "Сценарии", exact: true })).toBeVisible();
  await expect(page.getByLabel("Тестовая заявка")).toHaveCount(0);
  await expect(page.locator('header a[href$="/account"], footer a[href$="/account"]')).toHaveCount(
    0,
  );
  const responses = await page.evaluate(async () => {
    const read = await fetch("/api/portal/requests?country=montenegro");
    const write = await fetch("/api/service-requests", {
      method: "POST",
      body: JSON.stringify({
        country: "montenegro",
        city: "Budva",
        message: "Blocked",
        request_key: crypto.randomUUID(),
        category: "home",
        session_revision: 0,
      }),
    });
    return [read.status, write.status];
  });
  expect(responses).toEqual([401, 401]);
  await clickButton(page, "Войти");
  await clickButton(page, "Продолжить с Telegram");
  await page.getByLabel("Город").fill("Будва");
  await page.getByLabel("Тестовая заявка").fill("Проверка истории");
  await clickButton(page, "Добавить");
  await expect(page.locator("pre")).toContainText("Проверка истории");
  await page.getByRole("contentinfo").getByRole("link", { name: "Личный кабинет" }).click();
  await expect(page).toHaveURL("/montenegro/ru/account");
  const list = page.locator("main section ul");
  await expect(list).toContainText("Проверка истории");
  await clickButton(page, "Сменить аккаунт · Harry Potter");
  await clickButton(page, "Albus Dumbledore");
  await expect(page).toHaveURL("/montenegro/ru");
  await page.getByRole("contentinfo").getByRole("link", { name: "Кабинет заказчика" }).click();
  await expect(page.locator("main > h1")).toHaveText("Кабинет заказчика");
  await expect(list).toBeVisible();
  await expect(list).not.toContainText("Проверка истории");
  await page.getByRole("contentinfo").getByRole("link", { name: "Кабинет исполнителя" }).click();
  await expect(page).toHaveURL("/montenegro/ru/provider");
});

test("a discarded mock worker recovers on tab return without losing the account", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Worker eviction uses Chromium DevTools");
  await page.clock.install();
  await page.goto("/montenegro/ru");
  await clickButton(page, "Войти");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Telegram/ })
    .click();
  const header = page.getByRole("banner");
  const account = header.getByRole("link", { name: "Личный кабинет" });
  await account.click();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("ServiceWorker.enable");
  await expect(page.locator("main > h1")).toHaveText("Личный кабинет");
  // Evict the idle worker after the account's initial request has finished.
  await expect(page.locator("main section li").first()).toBeVisible();
  await cdp.send("ServiceWorker.stopAllWorkers");
  await page.clock.fastForward(31000);
  const missed = page.waitForResponse(
    (r) =>
      r.url().includes("/api/cabinets?") &&
      r.headers()["content-type"]?.startsWith("text/html") === true,
  );
  const resumed = page.waitForResponse(
    (r) => r.url().includes("/api/cabinets?") && r.fromServiceWorker(),
  );
  await page.evaluate(() =>
    document.dispatchEvent(new Event("visibilitychange", { bubbles: true })),
  );
  await missed;
  expect((await resumed).ok()).toBe(true);
  await expect(account).toBeVisible();
  await expect(header.getByRole("button", { name: /Harry Potter/ })).toBeVisible();
  await expect(page.locator("main > h1")).toHaveText("Личный кабинет");
  await clickButton(page, "Выйти");
  await expect(page).toHaveURL(/\/montenegro\/ru$/);
});

test("a session error never impersonates a guest and one retry recovers both consumers", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const realFetch = window.fetch.bind(window);
    let fail = true;
    window.fetch = async (input, init) => {
      if (fail && String(input).startsWith("/api/cabinets?") && !init?.signal?.aborted) {
        fail = false;
        return new Response(null, { status: 503 });
      }
      return realFetch(input, init);
    };
  });
  await page.goto("/montenegro/ru/provider");
  const main = page.getByRole("main");
  const header = page.getByRole("banner");
  await expect(main.getByRole("alert")).toContainText("Ошибка загрузки");
  await expect(header.getByRole("button", { name: "Войти" })).toHaveCount(0);
  await expect(header.getByRole("button", { name: "Повторить" })).toBeVisible();
  await main.getByRole("button", { name: "Повторить" }).click();
  await expect(header.getByRole("button", { name: "Войти" })).toBeVisible();
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("404 · Страница не найдена");
});

test("language changes keep an authorized page mounted and logout clears both locales", async ({
  page,
}) => {
  await page.goto("/montenegro/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "provider");
  await openDemoPage(page, "provider");
  const heading = page.locator("main > h1");
  await expect(heading).toHaveText("Кабинет исполнителя");
  const original = await heading.elementHandle();
  const sessionRequests: string[] = [];
  page.on("request", (r) => {
    if (new URL(r.url()).pathname === "/api/cabinets") sessionRequests.push(r.url());
  });
  const banner = page.getByRole("banner");
  await banner.getByRole("button", { name: /Русский/ }).click();
  await banner.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en\/provider$/);
  await expect(heading).not.toHaveText("Кабинет исполнителя");
  expect(await original.evaluate((node) => node.isConnected)).toBe(true);
  expect(sessionRequests).toEqual([]);
  await banner.getByRole("button", { name: /Sign out|Log out/ }).click();
  await expect(page).toHaveURL("/montenegro/en/partners");
  await page.goBack();
  await expect(page).toHaveURL("/montenegro/ru/partners");
  await expect(page.locator("main h1")).toHaveText("Предложите свои услуги");
  await expect(banner.getByRole("button", { name: "Войти" })).toBeVisible();
});

for (const [profile, name, path, logout, home] of [
  ["customer", "Harry Potter", "account", "/api/portal/logout", "/montenegro/ru"],
  [
    "incomplete",
    "Harry Potter",
    "provider/profile",
    "/api/portal/logout",
    "/montenegro/ru/partners",
  ],
  ["company", "Adria Rent", "car-rental/company", "/api/rentals/logout", "/montenegro/ru/partners"],
  ["admin", "Елена Орлова", "_office", "/api/workflow/admin/logout", "/montenegro/ru"],
  ["admin", "Елена Орлова", "_office/customers", "/api/workflow/admin/logout", "/montenegro/ru"],
  ["admin", "Елена Орлова", "_office/rentals", "/api/workflow/admin/logout", "/montenegro/ru"],
] as const) {
  test("direct sign-out returns to the section home from " + path, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 780 });
    await page.goto("/montenegro/ru/dev/mocks");
    await scenario(page, "Текущая сессия", profile);
    const banner = page.getByRole("banner");
    await expect(banner.getByText(name)).toBeVisible();
    await expect(banner.getByRole("link", { name })).toHaveCount(0);
    if (profile === "incomplete")
      await expect(banner.getByRole("button", { name: "Сменить аккаунт · " + name })).toBeVisible();
    else await expect(banner.getByRole("button", { name })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
    await openDemoPage(page, path);
    await expect(page).toHaveURL("/montenegro/ru/" + path);
    await expect(page.locator("main [role=status]")).toHaveCount(0);
    const request = page.waitForRequest(
      (r) => r.method() === "POST" && new URL(r.url()).pathname === logout,
    );
    await clickButton(page, "Выйти");
    await request;
    await expect(banner.getByRole("button", { name: "Войти" })).toBeVisible();
    await expect(page).toHaveURL(home);
    await expect(page.locator("main h1")).toHaveText(
      glossary.terms[home.endsWith("/partners") ? "partners.title" : "hero.title"].ru,
    );
    await page.goBack();
    await expect(page).toHaveURL("/montenegro/ru/dev");
  });
}

test("a rejected logout keeps the current cabinet open until retry succeeds", async ({ page }) => {
  await page.addInitScript(() => {
    const realFetch = window.fetch.bind(window);
    let fail = true;
    window.fetch = async (input, init) => {
      if (fail && String(input) === "/api/portal/logout") {
        fail = false;
        return Response.json({ ok: false });
      }
      return realFetch(input, init);
    };
  });
  await page.goto("/montenegro/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "customer");
  const banner = page.getByRole("banner");
  const account = banner.getByText("Harry Potter");
  await openDemoPage(page, "account");
  await expect(page).toHaveURL("/montenegro/ru/account");
  const exit = banner.getByRole("button", { name: "Выйти" });
  const original = await exit.elementHandle();
  const bounds = await exit.boundingBox();
  await clickButton(page, "Выйти");
  const retry = banner.getByRole("button", { name: "Повторить выход" });
  await expect(retry).toBeFocused();
  expect(await retry.boundingBox()).toEqual(bounds);
  expect(await retry.evaluate((node, initial) => node === initial, original)).toBe(true);
  await expect(page).toHaveURL("/montenegro/ru/account");
  await expect(account).toBeVisible();
  await expect(page.locator("main [role=status]")).toHaveCount(0);
  await clickButton(page, "Повторить выход");
  await expect(banner.getByRole("button", { name: "Войти" })).toBeVisible();
  await expect(page).toHaveURL("/montenegro/ru");
  await expect(page.locator("main h1")).toHaveText(glossary.terms["hero.title"].ru);
  await page.goBack();
  await expect(page).toHaveURL("/montenegro/ru/dev");
});

test("lost creation response retries once per draft, reset clears the signed-in user's input", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const send = window.fetch.bind(window);
    let loseResponse = true;
    window.fetch = async (input, init) => {
      const response = await send(input, init);
      if (loseResponse && String(input) === "/api/service-requests" && response.status === 201) {
        loseResponse = false;
        throw new TypeError("Simulated lost response");
      }
      return response;
    };
  });
  await page.goto("/montenegro/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "customer");
  const field = page.getByLabel("Тестовая заявка");
  await field.fill("   ");
  await clickButton(page, "Добавить");
  await expect(field).toHaveAccessibleDescription("Опишите задачу");
  await field.fill("Повторить отправку");
  await clickButton(page, "Добавить");
  await expect(page.locator("main [role=alert]")).toBeVisible();
  await clickButton(page, "Добавить");
  await expect(field).toHaveValue("");
  await expect(page.locator("pre")).toContainText("LOCAL-1");
  await expect(page.locator("pre")).not.toContainText("LOCAL-2");
  await field.fill("Повторить отправку");
  await clickButton(page, "Добавить");
  await expect(page.locator("pre")).toContainText("LOCAL-2");
  await field.fill("Черновик");
  await clickButton(page, "Сценарии");
  await clickButton(page, "Сбросить");
  await clickButton(page, "Готово");
  await expect(field).toHaveCount(0);
  await scenario(page, "Текущая сессия", "customer");
  await expect(field).toHaveValue("");
});

async function logoutWithDelayedConfirmation(page: Page) {
  await page.addInitScript(() => {
    const send = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const response = await send(input, init);
      if (String(input) === "/api/portal/logout" && response.ok) {
        await new Promise<void>((resolve) => {
          window.addEventListener("releaseLogout", () => resolve(), { once: true });
          document.documentElement.dataset.waiting = "true";
        });
      }
      return response;
    };
  });
  await page.goto("/montenegro/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "provider");
  await openDemoPage(page, "provider");
  await page.getByRole("link", { name: "Редактировать профиль" }).click();
  await expect(page.getByRole("heading", { name: "Профиль исполнителя" })).toBeVisible();
  await clickButton(page, "Выйти");
  await page.locator("html[data-waiting=true]").waitFor();
}

test("changing country during logout lands on the new market's showcase", async ({ page }) => {
  await logoutWithDelayedConfirmation(page);
  const header = page.getByRole("banner");
  await header.getByRole("button", { name: "Страна Черногория" }).click();
  await header.getByRole("link", { name: "Сербия" }).click();
  await expect(page).toHaveURL("/serbia/ru/provider/profile");
  await page.evaluate(() => window.dispatchEvent(new Event("releaseLogout")));
  await expect(header.getByRole("button", { name: "Войти", exact: true })).toBeVisible();
  await expect(page).toHaveURL("/serbia/ru/partners");
  await expect(page.locator("main h1")).toHaveText("Предложите свои услуги");
  expect((await page.reload())?.status()).toBe(200);
});

test("a session refresh that observes logout first replaces the open profile with its home", async ({
  page,
}) => {
  await logoutWithDelayedConfirmation(page);
  // Return to the tab after the session's freshness interval, before the POST resolves.
  await page.clock.setFixedTime(new Date(Date.now() + 60_000));
  await page.evaluate(() => window.dispatchEvent(new Event("visibilitychange")));
  await expect(page.getByRole("button", { name: "Войти", exact: true })).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event("releaseLogout")));
  await expect(page).toHaveURL("/montenegro/ru/partners");
  expect((await page.reload())?.status()).toBe(200);
  await expect(page.locator("main h1")).toHaveText("Предложите свои услуги");
  await page.goBack();
  await expect(page).toHaveURL("/montenegro/ru/partners");
  await expect(page.locator("main h1")).toHaveText("Предложите свои услуги");
});

test("a delayed logout cannot end a newer session", async ({ page }) => {
  await page.addInitScript(() => {
    const send = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      if (String(input) === "/api/portal/logout") {
        await new Promise<void>((resolve) => {
          window.addEventListener("releaseLogout", () => resolve(), { once: true });
          document.documentElement.dataset.waiting = "true";
        });
      }
      return send(input, init);
    };
  });
  await page.goto("/montenegro/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "customer");
  await clickButton(page, "Выйти");
  await page.locator("html[data-waiting=true]").waitFor();
  await scenario(page, "Текущая сессия", "provider");
  const banner = page.getByRole("banner");
  await expect(banner.getByText("Albus Dumbledore")).toBeVisible();
  const response = page.waitForResponse("**/api/portal/logout");
  await page.evaluate(() => window.dispatchEvent(new Event("releaseLogout")));
  expect((await response).status()).toBe(409);
  await expect(banner.getByRole("button", { name: "Выйти" })).toBeEnabled();
  await page.getByLabel("Источник").selectOption("session");
  await expect(page.locator("pre")).toContainText("Albus Dumbledore");
});

test("session preview exposes failures and recovers via retry", async ({ page }) => {
  await page.addInitScript(() => {
    const send = window.fetch.bind(window);
    let fail = true;
    window.addEventListener("restoreSession", () => {
      fail = false;
    });
    window.fetch = async (input, init) => {
      if (fail && String(input).startsWith("/api/cabinets?")) {
        return new Response(null, { status: 503 });
      }
      return send(input, init);
    };
  });
  await page.goto("/montenegro/ru/dev/mocks");
  await page.getByRole("banner").getByRole("button", { name: "Повторить" }).waitFor();
  await page.getByLabel("Источник").selectOption("session");
  const main = page.getByRole("main");
  await expect(main.getByRole("alert")).toContainText("503");
  await page.evaluate(() => window.dispatchEvent(new Event("restoreSession")));
  await main.getByRole("button", { name: "Повторить" }).click();
  await expect(main.locator("pre")).toContainText("authenticated");
});

test("keyboard language switch keeps the trigger focused and the development links mounted", async ({
  page,
}) => {
  await page.goto("/montenegro/ru/dev/mocks");
  const links = page.getByRole("navigation", { name: "Разработка" }).getByRole("link");
  await expect(links).toHaveCount(3);
  const original = await links.elementHandles();
  const trigger = page.getByRole("banner").getByRole("button").first();
  await trigger.press("Enter");
  await page.getByRole("banner").getByRole("link", { name: "English" }).press("Enter");
  await expect(page).toHaveURL("/montenegro/en/dev/mocks");
  await expect(trigger).toBeFocused();
  for (const node of original) expect(await node.evaluate((link) => link.isConnected)).toBe(true);
});

test("the provider showcase keeps the same profile copy and only changes the edit action", async ({
  page,
}) => {
  const section = page.locator("#join");
  const copy = new Set<string>();
  for (const profile of ["provider", "pending", "suspended"]) {
    await page.goto("/montenegro/ru/dev/mocks");
    await scenario(page, "Текущая сессия", profile);
    await page.locator('footer a[href="/montenegro/ru/partners"]').first().click();
    await expect(section.getByRole("heading")).toHaveText("Ваш профиль");
    const suspended = profile === "suspended";
    const action = section.getByRole(suspended ? "button" : "link", {
      name: "Редактировать профиль",
    });
    await expect(action).toBeVisible();
    copy.add((await section.innerText()).replace(/\s+/g, " ").trim());
    await action.click();
    if (suspended) {
      await expect(page.getByRole("dialog", { name: "Профиль приостановлен" })).toBeVisible();
      await expect(page).toHaveURL("/montenegro/ru/partners");
    } else {
      await expect(page).toHaveURL("/montenegro/ru/provider/profile");
    }
  }
  expect(copy.size).toBe(1);
});

test("the provider showcase follows the account role without moving its navigation", async ({
  page,
}) => {
  await page.goto("/montenegro/ru/partners");
  const header = page.getByRole("banner");
  await header.getByRole("button", { name: "Войти", exact: true }).click();
  await clickButton(page, "Продолжить с Telegram");
  await expect(header.getByText("Harry Potter")).toBeVisible();
  await expect(page).toHaveURL("/montenegro/ru/partners");
  const section = page.locator("#join");
  await expect(section.getByRole("button", { name: "Стать исполнителем" })).toBeEnabled();
  await expect(section.getByRole("button", { name: "войдите" })).toHaveCount(0);
  const become = header.getByRole("button", { name: "Стать исполнителем" });
  await expect(become).toBeEnabled();
  const anchor = header.getByRole("navigation").getByRole("link").first();
  await page.evaluate(() => document.fonts.ready);
  const before = await anchor.boundingBox();
  await clickButton(page, "Сменить аккаунт · Harry Potter");
  await clickButton(page, "Albus Dumbledore");
  await expect(header.getByText("Albus Dumbledore")).toBeVisible();
  await expect(page).toHaveURL("/montenegro/ru");
  await chooseSection(page, "Исполнителям");
  await expect(become).toHaveCount(0);
  await expect(section.getByRole("heading")).toHaveText("Ваш профиль");
  const edit = section.getByRole("link", { name: "Редактировать профиль" });
  await expect(edit).toHaveAttribute("href", "/montenegro/ru/provider/profile");
  expect(await anchor.boundingBox()).toEqual(before);
  await edit.click();
  await expect(page).toHaveURL("/montenegro/ru/provider/profile");
  await header.getByRole("link", { name: "На главную" }).click();
  await expect(edit).toBeVisible();
  await clickButton(page, "Выйти");
  await expect(become).toHaveAttribute("aria-haspopup", "dialog");
  await expect(section.getByRole("button", { name: "войдите" })).toBeVisible();
  await expect(page).toHaveURL("/montenegro/ru/partners");
  await chooseSection(page, "Заказчикам");
  await expect(header.getByRole("button", { name: "Оформить заявку" })).toHaveAttribute(
    "aria-haspopup",
    "dialog",
  );
});

test("switching to a customer leaves the restricted provider page for the customer showcase", async ({
  page,
}) => {
  await page.goto("/montenegro/ru/dev/mocks");
  await scenario(page, "Текущая сессия", "provider");
  await openDemoPage(page, "provider");
  await expect(page).toHaveURL("/montenegro/ru/provider");
  await clickButton(page, "Сменить аккаунт · Albus Dumbledore");
  await clickButton(page, "Harry Potter");
  await expect(page.getByRole("banner").getByText("Harry Potter")).toBeVisible();
  await expect(page).toHaveURL("/montenegro/ru");
});
