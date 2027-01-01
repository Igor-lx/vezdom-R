import { expect, test, type Page } from "@playwright/test";
import { sessionQueryPolicy } from "../src/shared/config/runtime/queries";
import { apiEndpoints } from "../src/shared/config/runtime/api";

const showcase = "/serbia/ru/partners";
const telegram = "Продолжить с Telegram";
const join = "Стать исполнителем";
const confirmJoin = (page: Page) =>
  page
    .getByRole("dialog")
    .getByRole("button", { name: "Зарегистрироваться как исполнитель" })
    .click();

async function customer(page: Page) {
  await page.goto(showcase);
  const header = page.getByRole("banner");
  await header.getByRole("button", { name: "Войти", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: telegram }).click();
  await expect(header.getByText("Harry Potter")).toBeVisible();
}

async function refresh(page: Page) {
  await page.clock.fastForward(sessionQueryPolicy.staleTime + 1);
  await page.evaluate(() => window.dispatchEvent(new Event("visibilitychange")));
}

test("a background identity change hides old requests before the next response", async ({
  page,
}) => {
  await page.clock.install();
  await customer(page);
  await page.evaluate(({ requests, session }) => {
    const original = window.fetch;
    let owner = "first";
    window.fetch = async (input, init) => {
      const url = String(input);
      if (url.startsWith(requests)) {
        if (owner === "second")
          await new Promise<void>((resolve) => {
            window.addEventListener("release-list", () => resolve(), { once: true });
          });
        return Response.json({
          requests: [{ id: "one", city: "City", message: owner, category: "home", status: "new" }],
        });
      }
      const result = await original(input, init);
      if (!url.startsWith(session)) return result;
      owner = "second";
      const data = await result.json();
      return Response.json({
        ...data,
        display_name: "Other customer",
        data_scope: "other",
        session_revision: data.session_revision + 1,
      });
    };
  }, apiEndpoints);
  await page.locator('footer a[href$="/ru/account"]').click();
  const content = page.getByRole("main");
  await expect(content).toContainText("first");
  await refresh(page);
  await expect(page.getByRole("banner")).toContainText("Other customer");
  await expect(content).not.toContainText("first");
  await expect(content.getByRole("status")).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event("release-list")));
  await expect(content).toContainText("second");
});

for (const label of ["Войти", "Регистрация"]) {
  test(
    label + " keeps the draft on refresh failure and focus inside both steps",
    async ({ page }) => {
      await page.clock.install();
      await page.goto(showcase);
      await page.getByRole("banner").getByRole("button", { name: label, exact: true }).click();
      const dialog = page.getByRole("dialog");
      if (label === "Регистрация") await dialog.getByRole("checkbox").check();
      await dialog.getByLabel("Email").press("Enter");
      await expect(dialog.getByRole("status")).toBeFocused();
      await page.keyboard.press("Tab");
      const code = dialog.getByLabel("Код из письма");
      await expect(code).toBeFocused();
      await code.fill("123");
      await page.evaluate((session) => {
        const original = window.fetch;
        window.fetch = async (input, init) =>
          String(input).startsWith(session)
            ? new Response("{}", { status: 500 })
            : original(input, init);
      }, apiEndpoints.session);
      await refresh(page);
      await expect(page.locator("header button[title='Повторить']")).toHaveCount(1);
      await expect(code).toHaveValue("123");
      await dialog.getByRole("button", { name: "Изменить email" }).click();
      await expect(dialog.getByRole("button", { name: telegram })).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
    },
  );
}

test("a session refresh cannot transfer an unconfirmed role change to a different customer", async ({
  page,
}) => {
  await page.clock.install();
  await customer(page);
  const header = page.getByRole("banner");
  await header.getByRole("button", { name: join }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Harry Potter");
  await page.evaluate((endpoint) => {
    const original = window.fetch;
    window.fetch = async (input, init) => {
      const response = await original(input, init);
      if (!String(input).startsWith(endpoint)) return response;
      const data = await response.json();
      return Response.json({
        ...data,
        display_name: "Other customer",
        data_scope: "other",
        session_revision: data.session_revision + 1,
      });
    };
  }, apiEndpoints.session);
  await refresh(page);
  await expect(header).toContainText("Other customer");
  await expect(dialog).toHaveCount(0);
  await header.getByRole("button", { name: join }).click();
  await expect(dialog).toContainText("Other customer");
});

for (const trigger of ["header", "#join"]) {
  async function delayJoin(page: Page) {
    await customer(page);
    await page.evaluate((endpoint) => {
      const original = window.fetch;
      window.fetch = async (input, init) => {
        if (String(input).startsWith(endpoint))
          await new Promise<void>((resolve) => {
            window.addEventListener("release-join", () => resolve(), { once: true });
          });
        return original(input, init);
      };
    }, apiEndpoints.becomeProvider);
    await page.locator(trigger).getByRole("button", { name: join }).click();
    await confirmJoin(page);
  }
  test(
    trigger + " keeps one pending role change across countries without forcing a redirect",
    async ({ page }) => {
      await delayJoin(page);
      const header = page.getByRole("banner");
      await header.getByRole("button", { name: "Страна Сербия" }).click();
      await header.getByRole("link", { name: "Черногория" }).click();
      await expect(page).toHaveURL("/montenegro/ru/partners");
      await expect(
        page.locator("header button[aria-busy=true], #join button[aria-busy=true]"),
      ).toHaveCount(2);
      await page.evaluate(() => window.dispatchEvent(new Event("release-join")));
      await expect(page.locator("#join a")).toHaveAttribute(
        "href",
        "/montenegro/ru/provider/profile",
      );
      await expect(page).toHaveURL("/montenegro/ru/partners");
    },
  );
  test(trigger + " follows the current language when joining completes", async ({ page }) => {
    await delayJoin(page);
    await expect(page.getByRole("button", { name: join })).toHaveCount(2);
    await expect(
      page.locator("header button[aria-busy=true], #join button[aria-busy=true]"),
    ).toHaveCount(2);
    await page.locator('footer a[href$="/en/partners"]').click();
    await expect(page).toHaveURL("/serbia/en/partners");
    await page.evaluate(() => window.dispatchEvent(new Event("release-join")));
    await expect(page).toHaveURL("/serbia/en/provider/profile");
  });

  test(trigger + " shares a failed join and lets the other button retry", async ({ page }) => {
    await customer(page);
    await page.evaluate((endpoint) => {
      const original = window.fetch;
      let fail = true;
      window.fetch = async (input, init) => {
        if (fail && String(input).startsWith(endpoint)) {
          fail = false;
          return new Response("{}", { status: 500 });
        }
        return original(input, init);
      };
    }, apiEndpoints.becomeProvider);
    await page.locator(trigger).getByRole("button", { name: join }).click();
    await confirmJoin(page);
    await expect(page.getByRole("button", { name: "Повторить", exact: true })).toHaveCount(2);
    await expect(page.getByRole("alert")).toContainText("Не удалось");
    const other = trigger === "header" ? "#join" : "header";
    await page.locator(other).getByRole("button", { name: "Повторить" }).click();
    await confirmJoin(page);
    await expect(page).toHaveURL("/serbia/ru/provider/profile");
    await page.goBack();
    await expect(page.locator("#join a")).toHaveAttribute("href", "/serbia/ru/provider/profile");
    await expect(page.getByRole("alert")).toHaveCount(0);
  });
}

test("an immediate cabinet reload recovers without exposing a fresh direct URL", async ({
  page,
}) => {
  await customer(page);
  const account = "/serbia/ru/account";
  await page.locator('footer a[href$="/ru/account"]').click();
  await page.waitForURL(account);
  await page.reload();
  await expect(page).toHaveURL("/serbia/ru");
  expect((await page.goto(account))?.status()).toBe(404);
  await expect(page.locator("main h1")).toContainText("404");
});

test("explicit index uses the root redirect and preserves URL state", async ({ page }) => {
  await page.goto("/index.html?from=direct#questions");
  await expect(page).toHaveURL("/montenegro/ru?from=direct#questions");
  await expect(page.locator("main h1")).not.toContainText("404");
});

test("the header shows the service action as a preview only for a known service", async ({
  page,
}) => {
  await page.goto("/montenegro/ru/services/cleaning");
  const action = page.getByRole("banner").getByRole("button", { name: "Оформить заявку" });
  await expect(action).toBeDisabled();
  await page.goto("/montenegro/ru/services/unknown");
  await expect(page.locator("main h1")).toContainText("404");
  await expect(action).toHaveCount(0);
});

for (const method of ["telegram", "email"]) {
  test(
    "the request action continues after " + method + " but cancellation clears it",
    async ({ page }) => {
      const home = "/serbia/ru";
      await page.goto(home);
      const header = page.getByRole("banner");
      const action = header.getByRole("button", { name: "Оформить заявку" });
      const dialog = page.getByRole("dialog");
      await action.click();
      await expect(dialog).toBeVisible();
      await page.keyboard.press("Escape");
      await header.getByRole("button", { name: "Войти", exact: true }).click();
      await dialog.getByRole("button", { name: telegram }).click();
      const link = header.getByRole("link", { name: "Оформить заявку" });
      await expect(link).toHaveAttribute("href", home + "/account/request");
      await expect(page).toHaveURL(home);
      await link.click();
      await expect(page).toHaveURL(home + "/account/request");
      await header.getByRole("button", { name: "Выйти" }).click();
      await expect(page).toHaveURL(home);
      await action.click();
      if (method === "telegram") await dialog.getByRole("button", { name: telegram }).click();
      else {
        await dialog.getByLabel("Email", { exact: true }).press("Enter");
        const code = dialog.getByLabel("Код из письма");
        await code.fill("123456");
        await code.press("Enter");
      }
      await expect(page).toHaveURL(home + "/account/request");
      await expect(page.locator("main h1")).toHaveText("Оформить заявку");
    },
  );
}

test("a suspended provider sees support instead of an editor and cannot bypass it", async ({
  page,
}) => {
  await customer(page);
  const header = page.getByRole("banner");
  await header.getByRole("button", { name: /Сменить аккаунт/ }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Lord Voldemort/ })
    .click();
  await expect(page).toHaveURL("/serbia/ru");
  await page.locator('footer a[href="/serbia/ru/partners"]').first().click();
  const edit = page.locator("#join").getByRole("button", { name: "Редактировать профиль" });
  await edit.click();
  const dialog = page.getByRole("dialog", { name: "Профиль приостановлен" });
  await expect(dialog).toContainText("не можете редактировать");
  await expect(page).toHaveURL(showcase);
  await page.keyboard.press("Escape");
  await expect(edit).toBeFocused();
  await edit.click();
  await dialog.getByRole("link", { name: "Связаться с поддержкой" }).click();
  await expect(page).toHaveURL("/serbia/ru/provider/support");
  await expect(dialog).toHaveCount(0);
  await page.evaluate(() => {
    history.pushState({}, "", "/serbia/ru/provider/profile");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await expect(page.locator("main h1")).toContainText("404");
  await expect(header).toContainText("Lord Voldemort");
});

test("country changes keep guest and signed-in controls mounted without another identity request", async ({
  page,
}) => {
  await page.goto("/montenegro/ru");
  const header = page.getByRole("banner");
  const requests: string[] = [];
  await expect(header.getByRole("button", { name: "Войти", exact: true })).toBeVisible();
  page.on("request", (r) => {
    if (new URL(r.url()).pathname === apiEndpoints.session) requests.push(r.url());
  });
  for (const signedIn of [false, true]) {
    if (signedIn) {
      await header.getByRole("button", { name: "Войти", exact: true }).click();
      await page.getByRole("dialog").getByRole("button", { name: telegram }).click();
      await expect(header.getByRole("link", { name: "Личный кабинет" })).toBeVisible();
    }
    const nodes = await header
      .locator('[data-session] button, a[href$="/ru/account"]')
      .elementHandles();
    expect(nodes.length).toBe(signedIn ? 3 : 2);
    for (const [from, to, path] of [
      ["Черногория", "Сербия", "/serbia/ru"],
      ["Сербия", "Черногория", "/montenegro/ru"],
    ] as const) {
      await header.getByRole("button", { name: "Страна " + from }).click();
      await header.getByRole("link", { name: to }).click();
      await expect(page).toHaveURL(path);
      await expect(header.getByRole("button", { name: "Страна " + to })).toBeVisible();
      for (const node of nodes) expect(await node.evaluate((n) => n.isConnected)).toBe(true);
      if (signedIn)
        await expect(header.getByRole("link", { name: "Личный кабинет" })).toHaveAttribute(
          "href",
          path + "/account",
        );
      expect(requests).toEqual([]);
    }
  }
});

test("the account replaces the request list when the country changes", async ({ page }) => {
  await customer(page);
  await page.locator('footer a[href$="/ru/account"]').click();
  const main = page.getByRole("main");
  await expect(main).toContainText("Belgrade");
  await expect(main).not.toContainText("Budva");
  const header = page.getByRole("banner");
  await header.getByRole("button", { name: "Страна Сербия" }).click();
  await header.getByRole("link", { name: "Черногория" }).click();
  await expect(main).toContainText("Budva");
  await expect(main).not.toContainText("Belgrade");
});
