import { expect, test } from "@playwright/test";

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
