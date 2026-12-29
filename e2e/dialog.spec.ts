import { expect, test } from "@playwright/test";

test("email delivery follows the submitted address and resets the code only on success", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/montenegro/ru");
  await page.getByRole("banner").getByRole("button", { name: "Регистрация" }).click();
  const dialog = page.getByRole("dialog");
  const provider = dialog.getByRole("checkbox");
  await provider.check();
  const email = dialog.getByLabel("Email", { exact: true });
  const send = dialog.getByRole("button", { name: "Продолжить с Email" });
  const change = dialog.getByRole("button", { name: "Изменить email" });
  const wait = dialog.getByRole("button", { name: /Повторная отправка доступна через/ });
  const resend = dialog.getByRole("button", { name: "Отправить код ещё раз" });
  const code = dialog.getByLabel("Код из письма");
  await email.fill("first@example.com");
  await send.click();
  await expect(code).toHaveAccessibleDescription(/first@example.com/);
  await expect(wait).toBeDisabled();
  await page.clock.fastForward(35_000);
  await change.click();
  await expect(provider).toBeChecked();
  await send.click();
  await expect(wait).toHaveText(/0:2\d/);
  await change.click();
  await email.fill("corrected@example.com");
  await send.click();
  await expect(code).toHaveAccessibleDescription(/corrected@example.com/);
  await expect(dialog).not.toContainText("first@example.com");
  await expect(wait).toHaveText(/1:00|0:59/);
  await code.fill("000000");
  await code.press("Enter");
  await expect(dialog.getByRole("alert")).toBeVisible();
  await page.clock.fastForward(30_000);
  await expect(wait).toBeDisabled();
  await expect(code).toHaveValue("000000");
  await page.clock.fastForward(30_000);
  await expect(resend).toBeEnabled();
  await resend.click();
  await expect(dialog.getByRole("status")).toContainText("повторно отправили");
  await expect(wait).toBeDisabled();
  await expect(code).toHaveValue("");
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await code.fill(" 123456 ");
  await code.press("Enter");
  await expect(page).toHaveURL("/montenegro/ru/provider/profile");
});

for (const trigger of ["Войти", "Регистрация"]) {
  test(`${trigger}: dragging a code selection across the dialog edge keeps the form open`, async ({
    page,
  }) => {
    await page.goto("/montenegro/ru");
    const open = page.getByRole("banner").getByRole("button", { name: trigger, exact: true });
    await open.click();
    const dialog = page.getByRole("dialog");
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
    await page.mouse.move(outside, y, { steps: 8 });
    await page.mouse.up();
    await expect(dialog).toBeVisible();
    await expect(code).toHaveValue("000000");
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
