import { expect, test, type Locator } from "@playwright/test";

function typography(locator: Locator) {
  return locator.evaluate((node) => {
    const { fontSize, fontWeight, lineHeight, color } = getComputedStyle(node);
    return { fontSize, fontWeight, lineHeight, color };
  });
}

test("the cookie dialog keeps its own typography inside the footer", async ({ page }) => {
  await page.goto("/montenegro/ru/safety");
  const dialog = page.getByRole("dialog");
  const bodyFont = await page.locator("body").evaluate((node) => getComputedStyle(node).font);
  await page.getByRole("button", { name: "Настройки cookie", exact: true }).click();
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((node) => getComputedStyle(node).font)).toBe(bodyFont);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});

test("documents only appear when creating an account and keep the provider section in new tabs", async ({
  page,
}) => {
  await page.goto("/montenegro/ru/partners");
  const header = page.getByRole("banner");
  const dialog = page.getByRole("dialog");
  await header.getByRole("button", { name: "Войти", exact: true }).click();
  await expect(dialog.getByRole("link")).toHaveCount(0);
  await dialog.getByRole("button", { name: "Зарегистрироваться" }).click();
  await expect(dialog.getByRole("link")).toHaveCount(2);
  const agreement = dialog.getByRole("checkbox");
  await expect(agreement).not.toBeChecked();
  for (const [name, path] of [
    ["условия использования", "terms"],
    ["политику конфиденциальности", "privacy"],
  ] as const) {
    const link = dialog.getByRole("link", { name });
    const opened = page.waitForEvent("popup");
    await link.click();
    const policy = await opened;
    await expect(policy).toHaveURL("/montenegro/ru/provider/" + path);
    await policy.locator("main nav a").click();
    await expect(policy).toHaveURL("/montenegro/ru/partners");
    await policy.close();
    await expect(dialog).toHaveAccessibleName("Регистрация");
    await expect(agreement).not.toBeChecked();
  }
});

async function expectQuietEditing(field: Locator) {
  await field.fill("1");
  await field.press("Backspace");
  await field.blur();
  await expect(field).toHaveValue("");
  await expect(field).toHaveAttribute("aria-invalid", "false");
  await expect(field.page().getByRole("dialog").getByRole("alert")).toHaveCount(0);
}

test("email delivery follows the submitted address and resets the code only on success", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/montenegro/ru");
  await page.getByRole("banner").getByRole("button", { name: "Регистрация" }).click();
  const dialog = page.getByRole("dialog");
  const provider = dialog.getByRole("switch");
  await provider.check();
  await dialog.getByRole("checkbox").check();
  const email = dialog.getByLabel("Email", { exact: true });
  const send = dialog.getByRole("button", { name: "Продолжить с Email" });
  const change = dialog.getByRole("button", { name: "Изменить email" });
  const wait = dialog.getByRole("timer");
  const resend = dialog.getByRole("button", { name: "Отправить код ещё раз" });
  const code = dialog.getByLabel("Код из письма");
  await email.fill("first@example.com");
  await send.click();
  await expect(code).toHaveAccessibleDescription(/first@example.com/);
  await expect(resend).toBeVisible();
  await expect(resend).toBeDisabled();
  await expect(resend).toHaveAccessibleDescription(/Повторная отправка доступна через/);
  await expect(resend.locator("svg")).toBeVisible();
  await expect(resend).toHaveCSS("cursor", "default");
  await expect(resend).toHaveCSS("text-decoration-line", "underline");
  await expect(resend).toHaveCSS("text-decoration-style", "dotted");
  await expect(wait).toHaveCSS("cursor", "default");
  await expect(wait).toHaveCSS("user-select", "none");
  await page.clock.fastForward(35_000);
  await change.click();
  await expect(provider).toBeChecked();
  await send.click();
  await expect(wait).toHaveText(/0:2\d/);
  await code.press("Enter");
  await expect(dialog.getByRole("alert")).toHaveText("Введите код из письма");
  await change.click();
  await expect(email).toHaveValue("first@example.com");
  await expectQuietEditing(email);
  await email.fill("corrected@example.com");
  await send.click();
  await expect(code).toHaveAccessibleDescription(/corrected@example.com/);
  await expect(dialog).not.toContainText("first@example.com");
  await expect(wait).toHaveText(/1:00|0:59/);
  await code.fill("000000");
  await code.press("Enter");
  await expect(dialog.getByRole("alert")).toBeVisible();
  await page.clock.fastForward(30_000);
  await expect(resend).toBeDisabled();
  const waitingBox = await dialog.boundingBox();
  const linkBox = await resend.boundingBox();
  const timerBox = await wait.boundingBox();
  const labelBox = await resend.getByText("Отправить код ещё раз").boundingBox();
  if (!linkBox || !timerBox || !labelBox) throw new Error("Missing resend button or countdown");
  expect(timerBox.y).toBeGreaterThanOrEqual(linkBox.y + linkBox.height);
  expect(timerBox.x).toBeCloseTo(labelBox.x);
  await expect(code).toHaveValue("000000");
  await page.clock.fastForward(30_000);
  await expect(resend).toBeEnabled();
  await expect(wait).toBeHidden();
  await expect(resend).not.toHaveAttribute("aria-describedby");
  expect(await dialog.boundingBox()).toEqual(waitingBox);
  expect(await resend.boundingBox()).toEqual(linkBox);
  await expect(resend).toHaveCSS("cursor", "pointer");
  await expect(resend).toHaveCSS("text-decoration-style", "solid");
  await resend.click();
  await expect(dialog.getByRole("status")).toContainText("повторно отправили");
  await expect(resend).toBeDisabled();
  await expect(resend).toHaveCSS("text-decoration-style", "dotted");
  await expect(wait).toBeVisible();
  await expect(code).toHaveValue("");
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await expectQuietEditing(code);
  await code.fill(" 123456 ");
  await code.press("Enter");
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL("/montenegro/ru/provider/profile");
});

async function textLines(locator: Locator) {
  return locator.evaluate((node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return range.getClientRects().length;
  });
}

async function horizontalBounds(locator: Locator) {
  return locator.evaluate((node) => {
    const { left, right } = node.getBoundingClientRect();
    return { left, right };
  });
}

test("desktop access screens share a width, with two lines for the provider hint and one for the spam hint", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/montenegro/ru");
  const dialog = page.getByRole("dialog");
  const widths = new Set<number>();
  for (const trigger of ["Войти", "Регистрация"]) {
    await page.getByRole("banner").getByRole("button", { name: trigger, exact: true }).click();
    const send = dialog.getByRole("button", { name: "Продолжить с Email" });
    await expect(send).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    widths.add(await dialog.evaluate((node) => node.getBoundingClientRect().width));
    const bounds = await horizontalBounds(send);
    expect(await horizontalBounds(dialog.getByLabel("Email", { exact: true }))).toEqual(bounds);
    expect(await horizontalBounds(dialog.getByRole("button", { name: /Telegram/ }))).toEqual(
      bounds,
    );
    if (trigger === "Регистрация") {
      expect(await textLines(dialog.getByText(/^После регистрации мы предложим/))).toBe(2);
      expect(await dialog.evaluate((node) => node.scrollHeight <= node.clientHeight)).toBe(true);
      await dialog.getByRole("checkbox").check();
    }
    await send.click();
    const hint = dialog.getByText(/Проверьте указанный адрес/);
    await expect(hint).toBeVisible();
    expect(await horizontalBounds(dialog.getByLabel("Код из письма"))).toEqual(bounds);
    expect(await horizontalBounds(dialog.locator('button[type="submit"]'))).toEqual(bounds);
    widths.add(await dialog.evaluate((node) => node.getBoundingClientRect().width));
    expect(await textLines(hint)).toBe(1);
    await page.keyboard.press("Escape");
  }
  expect(widths.size).toBe(1);
});

for (const trigger of ["Войти", "Регистрация"]) {
  test(`${trigger}: email and code errors stay inline without moving the dialog`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 680 });
    await page.goto("/montenegro/ru");
    await page.getByRole("banner").getByRole("button", { name: trigger, exact: true }).click();
    const dialog = page.getByRole("dialog");
    const email = dialog.getByLabel("Email", { exact: true });
    const alert = dialog.getByRole("alert");
    if (trigger === "Регистрация") await dialog.getByRole("checkbox").check();
    await expect(email).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const close = dialog.getByRole("button", { name: "Закрыть", exact: true });
    const background = () =>
      close.evaluate((node) => getComputedStyle(node, "::before").backgroundColor);
    const idle = await background();
    await close.hover();
    await expect.poll(background).not.toBe(idle);
    const initial = await dialog.boundingBox();
    const label = dialog.locator("form label");
    const submit = dialog.locator('button[type="submit"]');
    const emailLabel = await typography(label);
    const emailInput = await typography(email);
    const emailButton = await typography(submit);
    const linkStyle =
      trigger === "Войти"
        ? await typography(dialog.getByRole("button", { name: "Зарегистрироваться" }))
        : null;
    await expectQuietEditing(email);
    await dialog.getByRole("button", { name: "Продолжить с Email" }).click();
    await expect(alert).toHaveText("Введите email");
    await expect(email).toBeFocused();
    await expect(email).toHaveAccessibleDescription("Введите email");
    for (const address of ["bad@", "name@host", "a..b@example.com"]) {
      await email.fill(address);
      await email.press("Enter");
      await expect(alert).toHaveText("Некорректный формат email");
      await expect(email).toHaveAttribute("aria-invalid", "true");
      expect(await dialog.boundingBox()).toEqual(initial);
    }
    await email.fill("user+test@example.com");
    await email.press("Enter");
    const code = dialog.getByLabel("Код из письма");
    await expect(code).toBeVisible();
    expect(await typography(dialog.getByRole("status"))).toEqual(emailLabel);
    expect(await typography(label)).toEqual(emailLabel);
    expect(await typography(code)).toEqual(emailInput);
    expect(await typography(submit)).toEqual(emailButton);
    const changeEmail = dialog.getByRole("button", { name: "Изменить email" });
    await expect(changeEmail).toHaveCSS("text-decoration-line", "underline");
    if (linkStyle) expect(await typography(changeEmail)).toEqual(linkStyle);
    await expect(alert).toHaveCount(0);
    const step = await dialog.boundingBox();
    expect(step?.width).toBe(initial?.width);
    await expectQuietEditing(code);
    for (const value of ["", "   ", "12ab", "000000"]) {
      await code.fill(value);
      await code.press("Enter");
      await expect(alert).toHaveText(value.trim() ? "Неверный код" : "Введите код из письма");
      await expect(code).toHaveAttribute("aria-invalid", "true");
      await code.hover();
      const errorColor = await alert.evaluate((node) => getComputedStyle(node).color);
      await expect(code).toHaveCSS("border-top-color", errorColor);
      expect(await dialog.boundingBox()).toEqual(step);
    }
  });

  test(`${trigger}: dragging a code selection across the dialog edge keeps the form open`, async ({
    page,
  }) => {
    await page.goto("/montenegro/ru");
    const open = page.getByRole("banner").getByRole("button", { name: trigger, exact: true });
    await open.click();
    const dialog = page.getByRole("dialog");
    if (trigger === "Регистрация") await dialog.getByRole("checkbox").check();
    await dialog.getByRole("button", { name: "Продолжить с Email" }).click();
    const code = dialog.getByLabel("Код из письма");
    await code.fill("000000");
    await code.press("Enter");
    await expect(dialog.getByRole("alert")).toBeVisible();

    const field = await code.boundingBox();
    const panel = await dialog.boundingBox();
    if (!field || !panel) throw new Error("Missing code field or dialog");
    const y = field.y + field.height / 2;
    const inside = field.x + field.width / 2;
    const outside = panel.x / 2;
    await page.mouse.move(inside, y);
    await page.mouse.down();
    // Reach the input's leading padding before crossing the dialog edge.
    // Otherwise a wide dialog can skip the first digit between sampled mouse moves.
    const inset = await code.evaluate((node) => parseFloat(getComputedStyle(node).paddingLeft));
    await page.mouse.move(field.x + inset / 2, y, { steps: 8 });
    await page.mouse.move(outside, y);
    await page.mouse.up();
    await expect(dialog).toBeVisible();
    await expect(code).toHaveValue("000000");
    expect(
      await code.evaluate((node: HTMLInputElement) => [node.selectionStart, node.selectionEnd]),
    ).toEqual([0, 6]);
    await page.keyboard.press("Backspace");
    await expect(code).toHaveValue("");

    await page.mouse.down();
    await page.mouse.move(inside, y, { steps: 8 });
    await page.mouse.up();
    await expect(dialog).toBeVisible();
    await page.mouse.click(outside, y);
    await expect(dialog).toHaveCount(0);
    await expect(open).toBeFocused();
  });
}

test.describe("touch backdrop", () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 812 } });

  test("only a completed tap outside closes the dialog", async ({ page }) => {
    await page.goto("/montenegro/ru");
    await page.getByRole("banner").getByRole("button", { name: "Войти" }).tap();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    // A captured touch can still target the backdrop after moving inside the panel.
    await dialog.evaluate((panel) => {
      const { x, y, width, height } = panel.getBoundingClientRect();
      const touch = { bubbles: true, isPrimary: true, pointerType: "touch", pointerId: 7 };
      const outside = { ...touch, clientX: x + width / 2, clientY: y / 2 };
      const inside = { ...outside, clientY: y + height / 2 };
      for (const end of [inside, { ...outside, pointerId: 8 }, outside]) {
        panel.dispatchEvent(new PointerEvent("pointerdown", outside));
        if (end === outside) panel.dispatchEvent(new PointerEvent("pointercancel", outside));
        panel.dispatchEvent(new PointerEvent("pointerup", end));
        panel.dispatchEvent(new PointerEvent("click", end));
      }
    });
    await expect(dialog).toBeVisible();
    await page.touchscreen.tap(10, 10);
    await expect(dialog).toHaveCount(0);
  });
});
