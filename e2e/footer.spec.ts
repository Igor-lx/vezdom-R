import { test, expect } from "@playwright/test";
import { glossary } from "../src/shared/i18n/glossary";

test("the footer grows upward with available cabinets and shrinks on logout", async ({ page }) => {
  const footer = page.getByRole("contentinfo");
  const account = footer.locator('a[href$="/account"]');
  const provider = footer.locator('a[href$="/provider"]');
  const switchTo = async (name: string) => {
    await page.locator('header [data-session="signedIn"] button[aria-haspopup="dialog"]').click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: new RegExp(name) })
      .click();
  };
  const geometry = () =>
    footer.evaluate((root) => {
      const footer = root.getBoundingClientRect();
      const header = document.querySelector("header")!.getBoundingClientRect();
      return {
        top: footer.top + window.scrollY,
        bottom: footer.bottom + window.scrollY,
        headerHeight: header.height,
      };
    });
  for (const lang of ["ru", "en", "me"] as const) {
    await page.goto("/montenegro/" + lang);
    const login = page.getByRole("button", {
      name: glossary.terms["auth.sign_in"][lang],
      exact: true,
    });
    const logout = page.getByRole("button", {
      name: glossary.terms["auth.sign_out"][lang],
      exact: true,
    });
    await expect(login).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 768, 1280]) {
      // Leave enough space for the footer to grow upward even on a narrow screen.
      await page.setViewportSize({ width, height: 800 });
      const height = Math.ceil((await geometry()).bottom) + 200;
      await page.setViewportSize({ width, height });
      await expect(account.or(provider)).toHaveCount(0);
      const guest = await geometry();
      expect(guest.bottom).toBe(height);
      await login.click();
      await page
        .getByRole("dialog")
        .getByRole("button", { name: /Telegram/ })
        .click();
      await expect(account).toHaveText(glossary.terms.account[lang]);
      await expect(provider).toHaveCount(0);
      const customer = await geometry();
      expect(customer.top).toBeLessThan(guest.top);
      expect(customer.bottom).toBe(height);
      expect(customer.headerHeight).toBe(guest.headerHeight);
      await switchTo("Luke Skywalker");
      await expect(account).toHaveText(glossary.terms["account.customer"][lang]);
      await expect(provider).toHaveText(glossary.terms["account.provider"][lang]);
      const dualRole = await geometry();
      expect(dualRole.top).toBeLessThan(customer.top);
      expect(dualRole.bottom).toBe(height);
      expect(dualRole.headerHeight).toBe(guest.headerHeight);
      await switchTo("Darth Vaider");
      await expect(account).toHaveText(glossary.terms.account[lang]);
      expect(await geometry()).toEqual(customer);
      await logout.click();
      await expect(login).toBeVisible();
      await expect(account.or(provider)).toHaveCount(0);
      expect(await geometry()).toEqual(guest);
    }
  }
});

test("the address stays on one desktop line and aligns with the last contact row when wrapping", async ({
  page,
}) => {
  await page.goto("/montenegro/ru");
  const contacts = page.locator("footer address");
  await contacts.waitFor();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [305, 320, 768, 961, 1081, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const rows = await contacts.evaluate((node) =>
      Array.from(node.children, (child) => {
        const icon = child.querySelector("svg")!.getBoundingClientRect();
        return { y: icon.y + icon.height / 2, height: child.getBoundingClientRect().height };
      }),
    );
    expect(Math.abs(rows[2]!.y - rows[5]!.y)).toBeLessThan(2);
    expect(rows[5]!.y - rows[4]!.y).toBeCloseTo(rows[4]!.y - rows[3]!.y, 0);
    expect(rows[0]!.height).toBe(rows[1]!.height);
    if (width >= 961) expect(rows[5]!.height).toBe(rows[4]!.height);
    else expect(rows[5]!.height).toBeGreaterThan(rows[4]!.height);
  }
});

test("both logos return to the localized customer showcase and its top", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 540 });
  await page.goto("/montenegro/en/partners");
  const logo = { name: "VEZDOM", exact: true };
  const header = page.getByRole("banner").getByRole("link", logo);
  const footer = page.getByRole("contentinfo").getByRole("link", logo);
  for (const link of [header, footer]) {
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", "/montenegro/en");
  }
  await footer.click();
  await expect(page).toHaveURL("/montenegro/en");
  await expect(header).toBeInViewport();

  await footer.focus();
  await expect(footer).toBeInViewport();
  await footer.press("Enter");
  await expect(header).toBeInViewport();
  await expect(header).toBeFocused();
});

test("a footer language switch keeps the footer in view after an anchor jump", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/montenegro/ru#how");
  const footer = page.getByRole("contentinfo");
  await footer.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL("/montenegro/en");
  await expect(footer.getByRole("link", { name: "English" })).toBeInViewport();
});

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
  await expect(footer.locator("address")).toContainText("4. Proleterske bb, Budva, Crna Gora");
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

test("a failed cookie save keeps the draft only until the dialog closes", async ({ page }) => {
  await page.addInitScript(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "vezdom.demo.analytics") throw new Error("storage unavailable");
      write.call(this, key, value);
    };
  });
  await page.goto("/montenegro/ru");
  const open = page.getByRole("button", { name: "Настройки cookie" });
  const dialog = page.getByRole("dialog");
  await open.click();
  await dialog.getByRole("checkbox").check();
  await dialog.getByRole("button", { name: "Сохранить выбор" }).click();
  await expect(dialog.getByRole("alert")).toBeVisible();
  await expect(dialog.getByRole("checkbox")).toBeChecked();
  await page.keyboard.press("Escape");
  await open.click();
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await expect(dialog.getByRole("checkbox")).not.toBeChecked();
});

test("desktop footer columns move independently without affecting mobile layout", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/montenegro/ru");
  const footer = page.getByRole("contentinfo");
  const headings = footer.getByRole("heading", { level: 2 });
  await expect(headings).toHaveText(["Навигация", "Информация", "Язык", "Контакты"]);
  const measure = async (offsets: number[]) => {
    await footer.evaluate((element, values) => {
      ["nav", "info", "lang", "contacts"].forEach((column, i) => {
        element.style.setProperty("--" + column + "-margin", values[i] + "px");
      });
    }, offsets);
    return headings.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().left));
  };
  const neutral = [0, 0, 0, 0];
  const positions = await measure(neutral);
  const gaps = positions.slice(1).map((x, index) => x - positions[index]!);
  expect(Math.min(...gaps)).toBeGreaterThan(0);
  expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(1);
  const offsets = [8, -16, 24, -12];
  expect(await measure(offsets)).toEqual(positions.map((x, i) => x + offsets[i]!));
  await page.setViewportSize({ width: 390, height: 800 });
  expect(await measure(offsets)).toEqual(await measure(neutral));
});
