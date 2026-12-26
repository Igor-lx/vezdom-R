import { brand, glossary } from "../src/shared/i18n/glossary";
import { test, expect } from "@playwright/test";

test("the app opens the home page directly with no development UI", async ({ page }) => {
  const tools: string[] = [];
  page.on("request", (r) => {
    if (new URL(r.url()).pathname.includes("/src/dev/") && !r.url().includes("/src/dev/routes.ts"))
      tools.push(r.url());
  });
  await page.goto("/?from=start#top");
  await expect(page).toHaveURL(/\/montenegro\/ru\?from=start#top$/);
  await expect(page.locator("main > h1")).toHaveText("Заказчикам");
  await expect(page).toHaveTitle("Заказчикам · VEZDOM");
  await expect(page.getByRole("navigation", { name: "Разработка" })).toHaveCount(0);
  await expect(page.getByText("Сценарии")).toHaveCount(0);
  await page.goto("/montenegro/ru/sign-in");
  await expect(page).toHaveURL(/\/montenegro\/ru\/sign-in$/);
  await expect(page.locator("h1")).toHaveText("Войти");
  await page.getByRole("banner").getByRole("link", { name: "VEZDOM", exact: true }).click();
  await expect(page.locator("h1")).toHaveText("Заказчикам");
  expect(tools).toEqual([]);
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
  await expect(dialog.getByRole("checkbox")).toHaveCount(0);
  await expect(dialog).toContainText("При первом входе");
  await expect(dialog.getByRole("button", { name: "Продолжить с Telegram" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(signIn).toBeFocused();
  await register.click();
  await expect(dialog).toHaveAccessibleName("Регистрация");
  await expect(dialog).not.toContainText("Деморежим");
  const telegram = dialog.getByRole("button", { name: "Продолжить с Telegram" });
  const email = dialog.getByRole("button", { name: "Продолжить с Email", exact: true });
  await expect(email).toHaveCSS(
    "background-color",
    await telegram.evaluate((node) => getComputedStyle(node).backgroundColor),
  );
  await expect(email).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(dialog.getByRole("checkbox")).not.toBeChecked();
  await expect(dialog).toContainText("Если аккаунт уже есть");
  await dialog.getByRole("button", { name: "Продолжить с Telegram" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(header.getByText("Darth Vaider")).toBeVisible();
  await expect(register).toHaveCount(0);
  await expect(page).toHaveURL(url);
  const signOut = header.getByRole("button", { name: "Выйти" });
  await expect(signOut).toBeFocused();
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
  const option = dialog.getByRole("checkbox", { name: "Зарегистрироваться как Исполнитель" });
  const hint = "После регистрации Вы сможете заполнить профиль Исполнителя.";
  await register.click();
  const note = dialog.getByText(hint);
  await expect(note).toBeHidden();
  await expect(option).not.toHaveAttribute("aria-describedby");
  const initialBounds = await dialog.boundingBox();
  await option.check();
  await expect(option).toHaveAccessibleDescription(hint);
  await expect(note).toBeVisible();
  const label = dialog.getByText("Зарегистрироваться как Исполнитель", { exact: true });
  const font = await label.evaluate((node) => getComputedStyle(node).font);
  await expect(note).toHaveCSS("font", font);
  await expect(note).toHaveCSS("text-align", /^(start|left)$/);
  expect(await dialog.boundingBox()).toEqual(initialBounds);
  const submit = dialog.getByRole("button", { name: "Продолжить с Email", exact: true });
  const buttonBox = await submit.boundingBox();
  const noteBox = await note.boundingBox();
  const privacyBox = await dialog.getByRole("link").boundingBox();
  if (!buttonBox || !noteBox || !privacyBox) throw new Error("Missing registration controls");
  expect(noteBox.y).toBeGreaterThanOrEqual(buttonBox.y + buttonBox.height);
  expect(privacyBox.y).toBeGreaterThanOrEqual(noteBox.y + noteBox.height);
  expect(await dialog.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
  await page.keyboard.press("Escape");
  await register.click();
  await expect(option).not.toBeChecked();
  await dialog.getByRole("button", { name: "Продолжить с Telegram" }).click();
  await expect(banner.getByText("Darth Vaider")).toBeVisible();
  await expect(page).toHaveURL(source);
  await banner.getByRole("button", { name: "Выйти" }).click();
  await register.click();
  await option.check();
  await submit.click();
  const code = dialog.getByLabel("Код из письма");
  await expect(code).toBeVisible();
  await expect(dialog.getByRole("link")).toHaveCount(0);
  await code.fill("000000");
  await code.press("Enter");
  await expect(dialog.getByText("Неверный код")).toBeVisible();
  await expect(page).toHaveURL(source);
  const codeBounds = await dialog.boundingBox();
  await option.uncheck();
  await expect(note).toBeHidden();
  expect(await dialog.boundingBox()).toEqual(codeBounds);
  await expect(code).toHaveValue("000000");
  await option.check();
  await code.fill("  123456\u00a0 ");
  await code.press("Enter");
  await expect(page).toHaveURL("/montenegro/ru/provider/profile");
  await expect(page.locator("main > h1")).toHaveText("Профиль исполнителя");
  await expect(banner.getByText("Darth Vaider")).toBeVisible();
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "Мои заявки" }),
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
  await dialog.getByRole("checkbox", { name: "Register as a service provider" }).check();
  await telegram.click();
  await expect(page).toHaveURL("/montenegro/en/provider/profile");
  await page.goBack();
  await banner.getByRole("button", { name: "Sign out" }).click();
  await banner.getByRole("button", { name: "Sign in", exact: true }).click();
  await telegram.click();
  await expect(banner.getByText("Darth Vaider")).toBeVisible();
  await expect(page).toHaveURL(source);
});

test("leaving requests via logout replaces the page with the localized customer home", async ({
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
    .getByRole("link", { name: glossary.translation.customer.en })
    .click();
  await expect(page).toHaveURL("/montenegro/en/requests");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL("/montenegro/en");
  await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveText(
    glossary.translation.forCustomers.en,
  );
  await page.goBack();
  await expect(page).toHaveURL("/montenegro/en/partners");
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
      const label = await register.boundingBox();
      expect(before!.x + before!.width).toBeLessThan(label!.x);
      expect(before!.y).toBe(label!.y);
      expect(label!.x + label!.width).toBeLessThanOrEqual(width);
      await register.click();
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
      const name = await header.getByText("Darth Vaider").boundingBox();
      expect(await exit.boundingBox()).toEqual(before);
      expect(name!.x).toBe(label!.x);
      expect(name!.y).toBeLessThan(before!.y + before!.height);
      expect(name!.x + name!.width).toBeLessThanOrEqual(width);
      await exit.click();
      await expect(open).toBeVisible();
      expect(await open.evaluate((node, initial) => node === initial, original)).toBe(true);
    }
  }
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
  const privacy = dialog.getByRole("link", { name: "Конфиденциальность" });
  await expect(privacy).toBeVisible();
  const request = dialog.getByRole("button", { name: "Продолжить с Email", exact: true });
  await request.click();
  await expect(privacy).toHaveCount(0);
  await dialog.getByRole("button", { name: "Изменить email" }).click();
  await expect(privacy).toBeVisible();
  await expect(dialog.getByLabel("Email")).toHaveValue("check@example.com");
  await expect(dialog.getByLabel("Email")).toBeFocused();
  await request.click();
  const code = dialog.getByLabel("Код из письма");
  await code.fill("123 456");
  await code.press("Enter");
  await expect(dialog.getByRole("alert")).toHaveText("Неверный код");
  await dialog.getByRole("button", { name: "Закрыть" }).click();
  await expect(open).toBeFocused();
  await open.click();
  await expect(dialog.getByLabel("Email")).toHaveValue("demo@example.com");
  await request.click();
  await code.fill("  123456\u00a0 ");
  await dialog.getByRole("button", { name: "Войти", exact: true }).click();
  await expect(page.getByRole("banner").getByText("Darth Vaider")).toBeVisible();
  await expect(page).toHaveURL("/montenegro/ru");
});

test("direct URL, language, back, office and unknown paths", async ({ page }) => {
  await page.goto("/montenegro/ru/services/cleaning?ref=test#section");
  const country = page.locator("[data-country]");
  await expect(country).toHaveText("Черногория");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Уборка и химчистка");
  await expect(page).toHaveTitle("Уборка и химчистка · VEZDOM");
  await page.getByRole("button", { name: /Русский|^RU$/ }).click();
  await page.getByRole("banner").getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/montenegro\/en\/services\/cleaning\?ref=test#section$/);
  await expect(country).toHaveText("Montenegro");
  await expect(page.locator("h1")).toHaveText("Cleaning and upholstery care");
  await page.goBack();
  await expect(country).toHaveText("Черногория");
  await expect(page.locator("h1")).toHaveText("Уборка и химчистка");
  await page.goto("/montenegro/ru/_office");
  await expect(page.locator("h1")).toHaveText("Кабинет менеджера");
  await page.goto("/montenegro/me/_office/customers");
  await expect(page.locator("html")).toHaveAttribute("lang", "cnr-Latn");
  await expect(page.locator("h1")).toHaveText("Naručioci");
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

test("the header navigation link follows the audience, locale and browser history", async ({
  page,
}) => {
  await page.goto("/");
  const banner = page.getByRole("banner");
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toHaveText("Заказчикам");
  const toggle = banner.getByRole("link", { name: "Исполнителям" });
  await expect(toggle).toHaveAttribute("href", "/montenegro/ru/partners");
  await expect(toggle).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(toggle).toHaveCSS("text-decoration-line", "none");
  await toggle.hover();
  await expect(toggle).toHaveCSS("text-decoration-line", "underline");
  await toggle.press("Enter");
  await expect(page).toHaveURL(/\/montenegro\/ru\/partners$/);
  await expect(title).toHaveText("Исполнителям");
  const back = banner.getByRole("link", { name: "Заказчикам" });
  await expect(back).toBeFocused();
  await expect(back).toHaveAttribute("href", "/montenegro/ru");
  await expect(back).not.toHaveAttribute("aria-current", "page");
  await page.goBack();
  await expect(title).toHaveText("Заказчикам");
  await page.goForward();
  await expect(title).toHaveText("Исполнителям");
  await banner.getByRole("button", { name: /Русский/ }).click();
  await banner.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/montenegro\/en\/partners$/);
  await expect(page).toHaveTitle(glossary.translation.forProviders.en + " · " + brand);
  await banner.getByRole("link", { name: "For customers" }).click();
  await expect(page).toHaveURL(/\/montenegro\/en$/);
  await expect(title).toHaveText("For customers");
  await banner.getByRole("link", { name: glossary.translation.forProviders.en }).click();
  await banner.getByRole("link", { name: "VEZDOM" }).click();
  await expect(page).toHaveURL(/\/montenegro\/en$/);
  await expect(title).toHaveText("For customers");
  await page.goto("/montenegro/me/partners");
  await expect(title).toHaveText("Za izvođače");
  await banner.getByRole("link", { name: "Za naručioce" }).click();
  await expect(page).toHaveURL(/\/montenegro\/me$/);
  await expect(title).toHaveText("Za naručioce");
  await expect(banner.getByRole("link", { name: "Za izvođače" })).toBeVisible();
  await page.goto("/montenegro/me/unknown");
  await expect(banner.getByRole("link", { name: "Za izvođače" })).toHaveAttribute(
    "href",
    "/montenegro/me/partners",
  );
  await page.getByRole("link", { name: "Na početnu" }).click();
  await expect(page).toHaveURL(/\/montenegro\/me$/);
  await expect(title).toHaveText("Za naručioce");
});

test("the header keeps locale menus and one primary preview across showcases", async ({ page }) => {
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
  await expect(request).toBeDisabled();
  const original = await request.elementHandle();
  await header.getByRole("link", { name: "Исполнителям" }).click();
  const become = header.getByRole("button", { name: "Стать исполнителем" });
  await expect(become).toBeDisabled();
  expect(await become.evaluate((node, initial) => node === initial, original)).toBe(true);
  await language.click();
  await header.getByRole("link", { name: "English" }).click();
  await expect(header.getByRole("button", { name: "Country Montenegro" })).toBeVisible();
  await expect(header.getByRole("button", { name: "Become a service provider" })).toBeDisabled();
});

test("the header reserves only the current showcase's anchors without dummy navigation", async ({
  page,
}) => {
  await page.goto("/montenegro/ru");
  const nav = page.getByRole("navigation", { name: "Основная навигация" });
  for (const heading of ["Заказчикам", "Исполнителям"]) {
    await expect(page.locator("h1")).toHaveText(heading);
    const target = heading === "Заказчикам" ? "Исполнителям" : "Заказчикам";
    const anchors =
      heading === "Заказчикам" ? ["Как это работает", "Услуги"] : ["Как это работает"];
    await expect(nav.getByRole("link")).toHaveText([target, ...anchors]);
    await expect(nav.locator(':scope > [aria-hidden="true"]')).toBeVisible();
    const url = page.url();
    for (const name of anchors) {
      const section = nav.getByRole("link", { name, exact: true });
      await expect(section).toBeVisible();
      await expect(section).toBeDisabled();
      expect(await section.getAttribute("href")).toBeNull();
      await section.dispatchEvent("click");
      expect(page.url()).toBe(url);
    }
    await nav.getByRole("link", { name: target }).click();
  }
});

test("the audience switch, dot and shared link stay aligned within each language", async ({
  page,
}) => {
  const nav = page.getByRole("banner").getByRole("navigation");
  const switcher = nav.getByRole("link").first();
  const positions = () =>
    nav.evaluate((node) => {
      const audience = node.querySelector("a")!.getBoundingClientRect();
      const dot = node.querySelector('[aria-hidden="true"]')!.getBoundingClientRect();
      const common = node.querySelector("li a")!.getBoundingClientRect();
      return [
        audience.left,
        audience.width,
        audience.top,
        dot.left,
        dot.top,
        common.left,
        common.top,
      ];
    });
  for (const lang of ["ru", "en", "me"] as const) {
    await page.goto(`/montenegro/${lang}`);
    await expect(switcher).toHaveText(glossary.translation.forProviders[lang]);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 800 });
      const before = await positions();
      await switcher.click();
      await expect(switcher).toHaveText(glossary.translation.forCustomers[lang]);
      expect(await positions()).toEqual(before);
      await switcher.click();
      await expect(switcher).toHaveText(glossary.translation.forProviders[lang]);
      expect(await positions()).toEqual(before);
    }
  }
});

test("the header controls the audience width and each gap independently", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/montenegro/ru");
  const nav = page.getByRole("navigation", { name: "Основная навигация" });
  const links = nav.getByRole("link");
  await expect(links).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready);
  const dot = nav.locator(':scope > [aria-hidden="true"]');
  const countryDot = page.locator('[data-country] > [aria-hidden="true"]');
  for (const property of ["width", "height", "background-color", "border-radius"]) {
    await expect(dot).toHaveCSS(
      property,
      await countryDot.evaluate((el, key) => getComputedStyle(el).getPropertyValue(key), property),
    );
  }
  for (const sizes of [
    [130, 12, 12, 16],
    [150, 12, 12, 16],
    [150, 0, 12, 16],
    [150, 0, 18, 16],
    [150, 0, 18, 24],
  ]) {
    const measured = await nav.evaluate((node, values) => {
      const variables = [
        "--audience-min-width",
        "--gap-before-dot",
        "--gap-after-dot",
        "--page-links-gap",
      ];
      variables.forEach((name, i) => node.style.setProperty(name, values[i] + "px"));
      const audience = node.querySelector("a")!.getBoundingClientRect();
      const marker = node.querySelector('[aria-hidden="true"]')!.getBoundingClientRect();
      const first = node.querySelector("li:first-child a")!.getBoundingClientRect();
      const last = node.querySelector("li:last-child a")!.getBoundingClientRect();
      return [
        audience.width,
        marker.left - audience.right,
        first.left - marker.right,
        last.left - first.right,
      ];
    }, sizes);
    expect(measured).toEqual(sizes);
  }
  for (const [path, target, url] of [
    ["provider/profile", "Заказчикам", "/montenegro/ru"],
    ["requests", "Исполнителям", "/montenegro/ru/partners"],
    ["privacy", "Исполнителям", "/montenegro/ru/partners"],
  ] as const) {
    await page.goto("/montenegro/ru/" + path);
    await expect(links).toHaveText([target]);
    await expect(links).toHaveAttribute("href", url);
    await expect(nav.getByRole("list")).toHaveCount(0);
    await expect(dot).toHaveCount(0);
  }
});

test("breadcrumbs identify every page and lead to the localized section home", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  for (const [path, lang, homePage] of [
    ["/montenegro/ru", "ru", "forCustomers"],
    ["/montenegro/ru/partners", "ru", "forProviders"],
    ["/montenegro/en/partners", "en", "forProviders"],
    ["/montenegro/me/partners", "me", "forProviders"],
    ["/montenegro/ru/provider/profile", "ru", "forProviders"],
    ["/montenegro/en/provider?ref=customer#inbox", "en", "forProviders"],
    ["/montenegro/me/car-rental/company", "me", "forProviders"],
    ["/montenegro/ru/requests", "ru", "forCustomers"],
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
    const nav = page.getByRole("navigation", { name: glossary.translation.breadcrumbs[lang] });
    const country = page.locator("[data-country]");
    if (path.startsWith("/montenegro/")) {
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
    }
    const home = nav.getByRole("link", { name: glossary.terms.home[lang], exact: true });
    await expect(home).toHaveAttribute("href", homePath);
    await expect(home).toHaveCSS("text-decoration-line", "underline");
    const current = nav.locator('[aria-current="page"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveText(await page.locator("h1").innerText());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
    await home.click();
    await expect(page).toHaveURL(new URL(homePath, page.url()).href);
    await expect(page.locator("h1")).toHaveText(glossary.translation[homePage][lang]);
  }
});

test("the section home survives language changes, reload and browser history", async ({ page }) => {
  await page.goto("/montenegro/ru/provider/profile");
  await page
    .getByRole("banner")
    .getByRole("button", { name: /Русский/ })
    .click();
  await page.getByRole("banner").getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/montenegro\/en\/provider\/profile$/);
  const home = page
    .getByRole("navigation", { name: "Breadcrumbs" })
    .getByRole("link", { name: "Home" });
  await expect(home).toHaveAttribute("href", "/montenegro/en/partners");
  await page.reload();
  await home.click();
  await expect(page).toHaveURL(/\/montenegro\/en\/partners$/);
  await page
    .getByRole("banner")
    .getByRole("link", { name: glossary.translation.forCustomers.en })
    .click();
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
  await expect(alternatives).toHaveCount(2);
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
  await page.locator('header a[href$="/partners"]').click();
  await expect(page).toHaveURL("/montenegro/ru/partners");

  await loaded;
  await expect(page.locator("header [role=status]")).toHaveCount(0);
  await page.getByRole("banner").getByRole("button", { name: "Войти" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: "Продолжить с Telegram" })).toBeVisible();
  await expect(dialog.getByRole("checkbox")).toHaveCount(0);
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
  await page.locator('header a[href$="/partners"]').click();
  await expect(page.locator("main h1")).toHaveText("Исполнителям");
});

test("a footer transition starts at the top and Back restores scroll", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/montenegro/ru/privacy");
  const link = page.locator('footer a[href$="/partners"]');
  await link.scrollIntoViewIfNeeded();
  const offset = await page.evaluate(() => scrollY);
  expect(offset).toBeGreaterThan(0);
  await link.click();
  await expect(page.locator("main h1")).toHaveText("Исполнителям");
  await expect(page.getByRole("main")).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(offset);
});

test("large Montenegrin text fits narrow headers", async ({ page }) => {
  await page.goto("/montenegro/me");
  await page.getByRole("banner").getByRole("button").nth(2).waitFor();
  await page.evaluate(() => document.documentElement.style.setProperty("--body-size", "200%"));
  for (const width of [320, 371, 390, 421]) {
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
  await expect(dialog.getByRole("button", { name: /Darth Vaider Текущий/ })).toBeDisabled();
  const second = dialog.getByRole("button", { name: "Marko Jović", exact: true });
  await expect(second).toBeEnabled();
  const otherBox = await another.boundingBox();
  const secondBox = await second.boundingBox();
  expect(otherBox).toMatchObject({
    x: secondBox!.x,
    width: secondBox!.width,
    height: secondBox!.height,
  });
  await page.keyboard.press("Escape");
  await expect(picker).toBeFocused();
  await picker.press("Enter");
  await another.click();
  await expect(picker).toContainText("Alex #3");
  await picker.click();
  await expect(dialog.getByRole("button", { name: /Alex #3 Текущий/ })).toBeDisabled();
  await second.click();
  await expect(picker).toContainText("Marko Jović");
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
    await expect(header.getByText("test@example.com")).toBeVisible();
    await expect(picker).toHaveCount(0);
    await exit.click();
  }
  await open.click();
  await expect(quick).toBeVisible();
  await expect(another).toHaveCount(0);
  await quick.click();
  await expect(picker).toContainText("Marko Jović");
  await picker.click();
  await expect(dialog.getByText("test@example.com")).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: /Marko Jović Текущий/ })).toBeDisabled();
  await dialog.getByRole("button", { name: "Darth Vaider", exact: true }).click();
  await expect(picker).toContainText("Darth Vaider");
  await expect(page).toHaveURL(source);
});
