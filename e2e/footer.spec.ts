import { test, expect } from "@playwright/test";
import { glossary } from "../src/shared/i18n/glossary";
import { office, officeEmailLink } from "../src/shared/config/office";
import { termsUpdatedOn } from "../src/pages/TermsPage/config";
import { sectionMenu } from "./section";

test("the navigation column grows with available cabinets and the footer stays bottom-aligned", async ({
  page,
}) => {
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
      // Grid columns stretch to the tallest section. Measure the actual links.
      const navigation = root.querySelector("nav")!;
      return {
        top: footer.top + window.scrollY,
        bottom: footer.bottom + window.scrollY,
        headerHeight: header.height,
        navigationHeight:
          navigation.lastElementChild!.getBoundingClientRect().bottom -
          navigation.getBoundingClientRect().top,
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
      // Measure after viewport-relative content (the request preview) reaches its
      // maximum height, then leave room for the footer to grow upward.
      await page.setViewportSize({ width, height: 1200 });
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
      expect(customer.navigationHeight).toBeGreaterThan(guest.navigationHeight);
      expect(customer.top).toBeLessThanOrEqual(guest.top);
      expect(customer.bottom).toBe(height);
      expect(customer.headerHeight).toBe(guest.headerHeight);
      await switchTo("Albus Dumbledore");
      await expect(account).toHaveText(glossary.terms["account.customer"][lang]);
      await expect(provider).toHaveText(glossary.terms["account.provider"][lang]);
      const dualRole = await geometry();
      expect(dualRole.navigationHeight).toBeGreaterThan(customer.navigationHeight);
      expect(dualRole.top).toBeLessThanOrEqual(customer.top);
      expect(dualRole.bottom).toBe(height);
      expect(dualRole.headerHeight).toBe(guest.headerHeight);
      await switchTo("Harry Potter");
      await expect(account).toHaveText(glossary.terms.account[lang]);
      expect(await geometry()).toEqual(customer);
      await logout.click();
      await expect(login).toBeVisible();
      await expect(account.or(provider)).toHaveCount(0);
      expect(await geometry()).toEqual(guest);
    }
  }
});

for (const [country, lang, width] of [
  ["montenegro", "ru", 320],
  ["serbia", "en", 768],
  ["montenegro", "me", 1280],
] as const) {
  for (const section of ["forCustomers", "forProviders"] as const) {
    test(`information pages keep the ${section} section, locale and contact links in ${lang}`, async ({
      page,
    }) => {
      const locale = `/${country}/${lang}`;
      const root = section === "forProviders" ? locale + "/provider" : locale;
      const home = section === "forProviders" ? locale + "/partners" : locale;
      const homeLink = page
        .getByRole("banner")
        .getByRole("link", { name: glossary.translation.backHome[lang] });
      const main = page.getByRole("main");
      const footer = page.getByRole("contentinfo");
      const info = footer.getByRole("navigation", {
        name: glossary.translation.footerInformation[lang],
      });
      await page.setViewportSize({ width, height: 800 });
      await page.goto(home);
      for (const [id, path] of [
        ["termsOfUse", "terms"],
        ["privacy", "privacy"],
        ["safety", "safety"],
        ["aboutCompany", "about"],
      ] as const) {
        const title = glossary.terms[id === "privacy" ? "privacy.title" : id][lang];
        const link = info.getByRole("link", { name: glossary.terms[id][lang], exact: true });
        await expect(link).toHaveAttribute("href", root + "/" + path);
        await link.click();
        await expect(page).toHaveURL(root + "/" + path);
        await expect(link).toHaveAttribute("aria-current", "page");
        await expect(main.locator("h1")).toHaveText(title);
        await expect(main.locator('nav [aria-current="page"]')).toHaveText(title);
        await expect(sectionMenu(page, lang)).toHaveText(glossary.translation[section][lang]);
        await expect(main.locator("nav a")).toHaveAttribute("href", home);
        await expect(homeLink).toHaveAttribute("href", home);
        await expect(page).toHaveTitle(title + " · VEZDOM");
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
          ),
        ).toBe(true);
        if (id === "termsOfUse") {
          await expect(main.locator("h2")).toHaveCount(4);
          await expect(main.locator("time")).toHaveAttribute("datetime", termsUpdatedOn);
          await main.locator("article a").click();
          await expect(page).toHaveURL(root + "/privacy");
          await expect(main.locator("h1")).toHaveText(glossary.terms["privacy.title"][lang]);
          await expect(info.locator('a[aria-current="page"]')).toHaveText(
            glossary.terms.privacy[lang],
          );
          await page.goBack();
          await expect(page).toHaveURL(root + "/terms");
        } else if (id === "safety") {
          await expect(main.locator("article li")).toHaveCount(6);
          const name = glossary.terms["support.contact"][lang];
          const contact = main.getByRole("link", { name });
          await expect(contact).toHaveAttribute("href", root + "/support");
          await contact.click();
          await expect(page).toHaveURL(root + "/support");
          await expect(page.getByRole("dialog")).toHaveCount(0);
          await expect(main.locator("h1")).toHaveText(name);
          await page.reload();
          await expect(page).toHaveTitle(name + " · VEZDOM");
          await expect(main.locator('nav [aria-current="page"]')).toHaveText(name);
          await expect(main.locator("nav a")).toHaveAttribute("href", home);
          await page.goBack();
          await expect(page).toHaveURL(root + "/safety");
          await homeLink.click();
          await expect(page).toHaveURL(home);
        } else if (id === "aboutCompany") {
          await page.reload();
          await expect(main.locator("nav a")).toHaveAttribute("href", home);
          await expect(main.locator("strong")).toHaveText(glossary.terms["company.intro"][lang]);
          await expect(main.locator("address")).toContainText(office.address);
          await expect(main.getByRole("link", { name: office.email })).toHaveAttribute(
            "href",
            officeEmailLink,
          );
          await expect(main.getByRole("link", { name: office.phone })).toHaveAttribute(
            "href",
            "tel:" + office.phone.replaceAll(" ", ""),
          );
        }
      }
    });
  }
}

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
  // The URL changes before React commits the new showcase and restores scroll.
  await expect(header).toHaveAttribute("aria-current", "page");
  await expect(header).toBeInViewport();

  await footer.focus();
  await expect(footer).toBeInViewport();
  await footer.press("Enter");
  await expect(header).toBeInViewport();
  await expect(header).toBeFocused();
});

test("the footer logo returns instantly with or without a preceding anchor visit", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/montenegro/ru");
  const logo = page.getByRole("contentinfo").getByRole("link", { name: "VEZDOM", exact: true });
  for (const anchored of [false, true]) {
    if (anchored) {
      await page.locator('header a[href="#about"]').click();
      await expect(page.locator("html")).toHaveCSS("scroll-behavior", "smooth");
    }
    const top = await logo.evaluate((link) => {
      if (!(link instanceof HTMLAnchorElement)) throw new Error("Missing footer link");
      link.scrollIntoView({ behavior: "instant" });
      const before = window.scrollY;
      link.click();
      return { before, after: window.scrollY };
    });
    expect(top.before).toBeGreaterThan(0);
    expect(top.after).toBe(0);
    await expect(page).toHaveURL("/montenegro/ru");
  }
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
