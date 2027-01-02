import { expect, test, type Page } from "@playwright/test";
import { apiEndpoints } from "../src/shared/config/runtime/api";
import { photoBytes } from "../src/shared/config/runtime/request";
import { services } from "../src/shared/config/services";

const home = "/montenegro/ru";
const message = "Нужна няня на субботу с 10 до 14";
const form = (page: Page) => page.locator("main form");
const submit = (page: Page) => form(page).locator('[type="submit"]');
const receipt = (page: Page) => page.getByRole("dialog", { name: "Заявка принята" });

async function captureRequest(page: Page) {
  // Chromium omits the body of multipart requests containing a file from postDataBuffer.
  await page.evaluate((endpoint) => {
    const fetch = window.fetch;
    window.fetch = (input, init) => {
      if (String(input).endsWith(endpoint) && init?.body instanceof FormData) {
        const file = init.body.get("photo");
        document.body.dataset.sentTask = String(init.body.get("request"));
        if (file instanceof File) document.body.dataset.sentPhoto = file.name + ":" + file.size;
        window.fetch = fetch;
      }
      return fetch(input, init);
    };
  }, apiEndpoints.createRequest);
}

async function signIn(page: Page) {
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Telegram/ })
    .click();
  await expect(submit(page)).toBeEnabled();
}

async function fillTask(page: Page) {
  const task = form(page);
  await task.locator("[name=category]").selectOption("nanny");
  await task.locator("[name=city]").fill("  Будва  ");
  await task.locator("textarea").fill(message);
  await task.locator("[name=contact]").fill(" test@example.com ");
}

test("the public draft needs an explicit category and personal login before posting", async ({
  page,
}) => {
  await page.goto(home);
  const task = form(page);
  const category = task.locator("[name=category]");
  await expect(submit(page)).toBeDisabled();
  await expect(task.locator("textarea")).toHaveAttribute("rows", "6");
  const prompt = task.locator("p:has(button)");
  await expect(prompt).toContainText("Чтобы оформить заявку, войдите или зарегистрируйтесь.");
  expect(await prompt.evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThan(
    await submit(page).evaluate((el) => el.getBoundingClientRect().bottom),
  );
  const normal = await prompt.evaluate((el) => getComputedStyle(el).color);
  await expect(task.locator("small").last()).toHaveCSS("color", normal);
  await submit(page).hover();
  await expect(submit(page)).toHaveCSS("cursor", "not-allowed");
  await expect(prompt).toHaveCSS("color", normal);
  for (const link of await prompt.getByRole("button").all())
    await expect(link).toHaveCSS("color", normal);
  await category.hover();
  await expect(prompt).toHaveCSS("color", normal);
  await expect(category).toHaveValue("");
  await expect(category.locator("option")).toHaveCount(services.length + 1);
  await expect(task.getByRole("checkbox")).toHaveCount(0);
  await expect(task.locator("[type=file]")).toBeHidden();
  await task.locator("textarea").fill("Тест");
  await task.locator("[name=city]").fill("   ");
  await task.locator("[name=contact]").fill("ошибка");
  await task.evaluate((node) => (node as HTMLFormElement).requestSubmit());
  await expect(task.getByRole("alert")).toHaveCount(0);
  await page.locator("#request").getByRole("button", { name: "войдите" }).click();
  await signIn(page);
  await expect(task.locator("textarea")).toHaveValue("Тест");
  await submit(page).click();
  await expect(task.getByRole("alert")).toHaveCount(4);
  await expect(category).toBeFocused();
  await expect(category).toHaveCSS("outline-style", "none");
  await expect(category).toHaveAccessibleDescription(/Помощь с персональной задачей/);
  await fillTask(page);
  await expect(task.getByRole("alert")).toHaveCount(0);
  await submit(page).evaluate((el) => el.scrollIntoView({ block: "end", behavior: "instant" }));
  await submit(page).click();
  await expect(receipt(page)).toBeInViewport({ ratio: 1 });
  await expect(receipt(page)).toContainText(
    "Если потребуется уточнить детали, с вами свяжется менеджер.",
  );
  await expect(receipt(page)).toContainText("Отслеживать статус заявки");
  await expect(task).not.toContainText("Заявка принята");
  await expect(category).toHaveValue("");
  await receipt(page).getByRole("link", { name: "Мои заявки" }).click();
  await expect(page).toHaveURL(home + "/account");
  await expect(page.locator("main li").filter({ hasText: message })).toContainText("Принята");
  await expect(page.getByText(message, { exact: true })).toHaveCount(1);
});

test("the two pages share a draft, validate a hidden photo and send the optional fields", async ({
  page,
}) => {
  await page.goto(home);
  const task = form(page);
  await fillTask(page);
  const more = task.locator("summary");
  await more.click();
  await task.locator("[name=timing]").fill("Суббота");
  await expect(task.locator("input[name=currency]")).toHaveValue("EUR");
  await expect(task.locator("input[name=currency]")).not.toBeEditable();
  await task.locator("[name=budget]").fill("80,50");
  await task.locator("[name=payment]").selectOption("cash");
  const photo = task.locator("[type=file]");
  const png = await page.locator("header").screenshot();
  const file = { name: "photo.png", mimeType: "image/png", buffer: png };
  await photo.setInputFiles({ ...file, buffer: Buffer.alloc(photoBytes + 1) });
  await expect(task.getByRole("alert")).toContainText("5 МБ");
  await photo.setInputFiles({ ...file, buffer: Buffer.from("not a photo") });
  await expect(task.getByRole("alert")).toContainText("Не удалось открыть");
  await photo.setInputFiles(file);
  await expect(task.locator("img")).toBeVisible();
  await page.getByRole("banner").getByRole("button", { name: "Оформить заявку" }).click();
  await signIn(page);
  await expect(page).toHaveURL(home + "/account/request");
  await expect(task.locator("textarea")).toHaveValue(message);
  await expect(task.locator("[name=category]")).toHaveValue("nanny");
  await more.click();
  await expect(task.locator("img")).toBeVisible();
  await task.getByRole("button", { name: "Удалить фото" }).click();
  await expect(task.locator("img")).toHaveCount(0);
  await photo.setInputFiles({ ...file, mimeType: "text/plain", name: "bad.txt" });
  await expect(task.getByRole("alert")).toBeVisible();
  await more.click();
  await submit(page).click();
  await expect(task.getByRole("alert")).toBeVisible();
  await photo.setInputFiles(file);
  await expect(task.locator("img")).toBeVisible();
  await captureRequest(page);
  await submit(page).click();
  await expect(receipt(page)).toBeVisible();
  await receipt(page).getByRole("button", { name: "Закрыть" }).click();
  await expect(receipt(page)).toHaveCount(0);
  await expect(submit(page)).toBeFocused();
  await expect(page.getByText("Заявка принята")).toHaveCount(0);
  const data = await page.locator("body").getAttribute("data-sent-task");
  expect(data).toContain('"payment":"cash"');
  expect(data).toContain('"budget":"80.50"');
  expect(data).toContain('"currency":"EUR"');
  expect(data).toContain('"timing":"Суббота"');
  await expect(page.locator("body")).toHaveAttribute("data-sent-photo", "photo.png:" + png.length);
  await expect(photo).toBeHidden();
  await expect(task.locator("img")).toHaveCount(0);
});

test("language keeps the draft, a market change clears the city and logout clears everything", async ({
  page,
}) => {
  await page.goto(home);
  const header = page.getByRole("banner");
  await header.getByRole("button", { name: "Войти", exact: true }).click();
  await signIn(page);
  await fillTask(page);
  const task = form(page);
  await header.getByRole("button", { name: "Страна Черногория" }).click();
  await header.getByRole("link", { name: "Сербия" }).click();
  const city = task.locator("[name=city]");
  await expect(city).toHaveValue("");
  await expect(city).toHaveAttribute("placeholder", /Белград/);
  await city.fill("Belgrade");
  await header.getByRole("button", { name: "Язык Русский" }).click();
  await header.getByRole("link", { name: "English" }).click();
  await expect(city).toHaveValue("Belgrade");
  await expect(task.locator("textarea")).toHaveValue(message);
  await expect(task.locator("option:checked").first()).toHaveText("Nanny");
  await header.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(submit(page)).toBeDisabled();
  await expect(task.locator("textarea")).toHaveValue("");
  await expect(task.locator("[name=category]")).toHaveValue("");
  await expect(task.locator("[name=contact]")).toHaveValue("");
});

test("the market sets the currency without reinterpreting a typed amount", async ({ page }) => {
  await page.goto(home);
  const task = form(page);
  const header = page.getByRole("banner");
  const currency = task.locator("[name=currency]");
  const budget = task.locator("[name=budget]");
  async function checkFieldFonts() {
    const fonts = await task
      .locator("[name=timing], [name=budget], [name=payment]")
      .evaluateAll((fields) => fields.map((field) => getComputedStyle(field).font));
    expect(new Set(fonts).size).toBe(1);
    const reference = await budget.evaluate((field) => {
      const { fontFamily, fontWeight, fontSize } = getComputedStyle(field);
      return { fontFamily, fontWeight, size: parseFloat(fontSize) };
    });
    await expect(currency).toHaveCSS("font-family", reference.fontFamily);
    await expect(currency).toHaveCSS("font-weight", reference.fontWeight);
    await expect(currency).toHaveCSS("font-size", `${reference.size - 1}px`);
  }
  await task.locator("summary").click();
  await expect(currency).toHaveValue("EUR");
  await checkFieldFonts();
  const arrow = task.locator("[name=currency] + svg");
  await expect(arrow).toBeVisible();
  await expect(currency).toHaveCSS(
    "background-color",
    await budget.evaluate((el) => getComputedStyle(el).backgroundColor),
  );
  const original = await arrow.evaluate((el) => getComputedStyle(el).transform);
  const fixedWidth = await currency.evaluate((el) => el.getBoundingClientRect().width);
  await currency.hover();
  await page.mouse.down();
  try {
    await expect(arrow).not.toHaveCSS("transform", original);
    await expect(task.locator("select[name=currency]")).toHaveCount(0);
  } finally {
    await page.mouse.up();
  }
  await expect(arrow).toHaveCSS("transform", original);
  await budget.fill("80");
  await header.getByRole("button", { name: "Страна Черногория" }).click();
  await header.getByRole("link", { name: "Сербия" }).click();
  await expect(currency.locator("option")).toHaveText(["RSD", "EUR"]);
  await checkFieldFonts();
  await expect(arrow).toBeVisible();
  expect(await currency.evaluate((el) => el.getBoundingClientRect().width)).toBe(fixedWidth);
  await expect(currency).toHaveValue("EUR");
  await expect(budget).toHaveValue("80");
  await expect(currency).toHaveJSProperty("required", true);
  await task.getByRole("button", { name: "Очистить форму" }).click();
  await task.locator("summary").click();
  await expect(currency).toHaveValue("RSD");
  await expect(currency).toHaveJSProperty("required", false);
  await budget.fill("9500");
  await header.getByRole("button", { name: "Страна Сербия" }).click();
  await header.getByRole("link", { name: "Черногория" }).click();
  await expect(currency).toHaveValue("EUR");
  await expect(budget).toHaveValue("");
  await expect(task.locator("select[name=currency]")).toHaveCount(0);
});

test("Serbian currency is optional without an amount and budget errors reopen the panel", async ({
  page,
}) => {
  await page.goto("/serbia/ru");
  await page.getByRole("banner").getByRole("button", { name: "Войти", exact: true }).click();
  await signIn(page);
  await fillTask(page);
  const task = form(page);
  const currency = task.locator("[name=currency]");
  const budget = task.locator("[name=budget]");
  await task.locator("summary").click();
  await expect(currency).toHaveValue("RSD");
  await currency.selectOption("EUR");
  await budget.fill("30 €");
  await task.locator("summary").click();
  await submit(page).click();
  await expect(budget).toBeFocused();
  await expect(task.getByRole("alert")).toBeVisible();
  const tops = await task
    .locator("[name=timing], [name=budget], [name=currency]")
    .evaluateAll((fields) => fields.map((field) => Math.round(field.getBoundingClientRect().top)));
  expect(tops).toHaveLength(3);
  expect(new Set(tops).size).toBe(1);
  await budget.fill("");
  await expect(task.getByRole("alert")).toHaveCount(0);
  await expect(currency).toHaveJSProperty("required", false);
  await captureRequest(page);
  await submit(page).click();
  await expect(receipt(page)).toBeVisible();
  await expect(page.locator("body")).toHaveAttribute("data-sent-task", /"budget":""/);
  expect(await page.locator("body").getAttribute("data-sent-task")).not.toContain('"currency"');
  await page.keyboard.press("Escape");
  await expect(currency).toHaveValue("RSD");
});

test("switching Telegram users clears private fields even on the same showcase", async ({
  page,
}) => {
  await page.goto(home);
  const header = page.getByRole("banner");
  await header.getByRole("button", { name: "Войти", exact: true }).click();
  await signIn(page);
  await fillTask(page);
  const task = form(page);
  await expect(task.locator("summary")).toContainText("Сроки, бюджет, способ оплаты");
  await expect(task.locator("summary")).not.toContainText("(необязательно)");
  await task.getByText("Дополнительные сведения").click();
  await expect(task.locator("[name=payment] option:checked")).toHaveText("Наличными");
  await expect(task.locator("[name=payment] option")).toHaveText([
    "Наличными",
    "По счёту или банковским переводом",
    "По договорённости",
  ]);
  await task.locator("[name=budget]").fill("80");
  await header.getByRole("button", { name: /Сменить аккаунт/ }).click();
  await page.getByRole("dialog").getByText("Albus Dumbledore").click();
  await expect(header.getByText("Albus Dumbledore")).toBeVisible();
  await expect(task.locator("textarea")).toHaveValue("");
  await expect(task.locator("[name=contact]")).toHaveValue("");
  await expect(task.locator("[name=budget]")).toHaveValue("");
  await expect(submit(page)).toBeEnabled();
});

test("clearing a guest draft removes hidden fields and photo without submitting", async ({
  page,
}) => {
  await page.goto(home);
  const task = form(page);
  await fillTask(page);
  await task.locator("[name=name]").fill("Мария");
  await task.locator("summary").click();
  await task.locator("[name=budget]").fill("50");
  await task.locator("[name=timing]").fill("Суббота");
  await task.locator("[name=payment]").selectOption("invoice");
  await task.locator("[type=file]").setInputFiles({
    name: "photo.png",
    mimeType: "image/png",
    buffer: await page.locator("header").screenshot(),
  });
  await expect(task.locator("img")).toBeVisible();
  await task.locator("summary").click();
  await task.getByRole("button", { name: "Очистить форму" }).click();
  await expect(task.locator("details")).not.toHaveAttribute("open");
  for (const name of ["category", "city", "message", "name", "contact", "timing", "budget"]) {
    await expect(task.locator(`[name=${name}]`)).toHaveValue("");
  }
  await expect(task.locator("[name=payment]")).toHaveValue("cash");
  await expect(task.locator("img")).toHaveCount(0);
  await expect(task.getByRole("alert")).toHaveCount(0);
  await expect(submit(page)).toBeDisabled();
});

test("clear removes validation errors on the private form and leaves the session alone", async ({
  page,
}) => {
  await page.goto(home);
  await page.getByRole("banner").getByRole("button", { name: "Оформить заявку" }).click();
  await signIn(page);
  await expect(page).toHaveURL(home + "/account/request");
  const task = form(page);
  await expect(task.locator("p[inert]")).toHaveCount(0);
  await task.locator("summary").click();
  await task.locator("[name=contact]").fill("ошибка");
  await submit(page).click();
  await expect(task.getByRole("alert")).toHaveCount(4);
  await task.getByRole("button", { name: "Очистить форму" }).click();
  await expect(task.getByRole("alert")).toHaveCount(0);
  await expect(task.locator("details")).not.toHaveAttribute("open");
  await expect(task.locator("[name=contact]")).toHaveValue("");
  await expect(submit(page)).toBeEnabled();
  await expect(receipt(page)).toHaveCount(0);
});

test("the public form keeps its height across sign-in and logout", async ({ page }) => {
  await page.goto(home);
  const task = form(page);
  const login = task.getByRole("button", { name: "войдите" });
  await expect(login).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const heights = async () => {
    const sizes = [];
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const bounds = await task.evaluate((el) => {
        const form = el.getBoundingClientRect();
        const clear = el.querySelector("button[title]")!.getBoundingClientRect();
        const label = el.querySelector("label")!.getBoundingClientRect();
        const submit = el.querySelector('[type="submit"]')!.getBoundingClientRect();
        return {
          height: form.height,
          top: label.top - form.top,
          bottom: form.bottom - submit.bottom,
          aboveLabel: clear.bottom <= label.top,
          insetTop: clear.top - form.top,
          insetRight: form.right - clear.right,
        };
      });
      expect(bounds.aboveLabel).toBe(true);
      expect(bounds.insetTop).toBeGreaterThan(0);
      expect(bounds.insetRight).toBeCloseTo(bounds.insetTop, 1);
      expect(bounds.bottom - bounds.top).toBeCloseTo(17, 1);
      sizes.push(bounds.height);
    }
    return sizes;
  };
  const guest = await heights();
  await login.click();
  await signIn(page);
  await expect(login).toHaveCount(0);
  await expect(task.locator("p[inert]")).toBeHidden();
  expect(await heights()).toEqual(guest);
  await page.getByRole("banner").getByRole("button", { name: "Выйти" }).click();
  await expect(login).toBeVisible();
  expect(await heights()).toEqual(guest);
});

test("a lost response can be retried without creating a duplicate", async ({ page }) => {
  await page.goto(home);
  const header = page.getByRole("banner");
  await header.getByRole("button", { name: "Войти", exact: true }).click();
  await signIn(page);
  await fillTask(page);
  await page.evaluate((endpoint) => {
    const fetch = window.fetch;
    window.fetch = async (input, init) => {
      const response = await fetch(input, init);
      if (String(input).endsWith(endpoint) && response.ok) {
        window.fetch = fetch;
        throw new Error("Lost response");
      }
      return response;
    };
  }, apiEndpoints.createRequest);
  await submit(page).evaluate((el) => el.scrollIntoView({ block: "end", behavior: "instant" }));
  await submit(page).click();
  await expect(form(page).getByRole("alert")).toBeInViewport({ ratio: 1 });
  await expect(form(page).locator("textarea")).toHaveValue(message);
  await submit(page).click();
  await expect(receipt(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(receipt(page)).toHaveCount(0);
  await expect(submit(page)).toBeFocused();
  await fillTask(page);
  const second = "Присмотр за ребёнком в пятницу";
  await form(page).locator("textarea").fill(second);
  await submit(page).click();
  await expect(receipt(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await header.getByRole("link", { name: "Личный кабинет" }).click();
  await expect(page.getByText(second, { exact: true })).toHaveCount(1);
  await expect(page.getByText(message, { exact: true })).toHaveCount(1);
});
