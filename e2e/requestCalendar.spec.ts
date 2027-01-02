import { expect, test, type Locator, type Page } from "@playwright/test";

// Adjacent months can contribute another cell with the same day number.
function day(month: Locator, number: number) {
  return month.locator("td button").filter({ hasText: new RegExp("^" + number + "$") });
}

async function openRequest(page: Page, today = new Date(2027, 11, 29, 12)) {
  await page.clock.setFixedTime(today);
  await page.goto("/montenegro/ru");
  const form = page.locator("main form");
  await form.locator("summary").click();
  const field = form.locator("[name=timing]");
  const trigger = form.getByRole("button", { name: "Выбрать дату или период" });
  const panel = page.getByRole("dialog", { name: "Выбрать дату или период" });
  const start = panel.getByRole("region", { name: "Начало" });
  const end = panel.getByRole("region", { name: "Окончание" });
  const apply = panel.getByRole("button", { name: "Применить" });
  return { field, trigger, panel, start, end, apply };
}

test("calendar preserves typed notes on dismissal, commits a single day and clears it", async ({
  page,
}) => {
  const { field, trigger, panel, start, end, apply } = await openRequest(page);
  await field.fill("Любая суббота после обеда");
  await expect(panel).toBeHidden();
  await trigger.click();
  const today = start.locator('[aria-current="date"]');
  await expect(today).toBeFocused();
  await expect(day(start, 28)).toBeDisabled();
  await expect(end.getByRole("combobox")).toBeDisabled();
  await expect(panel.getByText("Очистить", { exact: true })).toHaveCount(0);
  await expect(apply).toBeDisabled();
  await today.click();
  await expect(start.getByText("Очистить")).toBeVisible();
  await expect(end.getByText("Очистить")).toHaveCount(0);
  await panel.getByText("Отмена").click();
  await expect(field).toHaveValue("Любая суббота после обеда");
  await trigger.click();
  await today.click();
  await apply.click();
  await expect(field).toHaveValue("29.12.2027");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(today).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(field).toHaveValue("29.12.2027");
  await trigger.click();
  await start.getByText("Очистить").click();
  await expect(panel.getByText("Очистить")).toHaveCount(0);
  await expect(field).toHaveValue("29.12.2027");
  await apply.click();
  await expect(field).toHaveValue("");
});

test("clearing the end keeps the start, clearing the start resets both", async ({ page }) => {
  const { field, trigger, panel, start, end, apply } = await openRequest(page);
  const range = "30.12.2027–31.12.2027";
  await field.fill(range);
  await trigger.click();
  const clearStart = start.getByRole("button", { name: "Очистить обе даты" });
  const clearEnd = end.getByRole("button", { name: "Очистить дату окончания" });
  await expect(clearStart).toBeVisible();
  await clearEnd.click();
  await expect(clearEnd).toHaveCount(0);
  await expect(clearStart).toBeVisible();
  await expect(start.getByRole("button", { pressed: true })).toHaveText("30");
  await day(end, 31).click();
  await clearStart.click();
  await expect(panel.getByText("Очистить")).toHaveCount(0);
  await expect(panel.getByRole("button", { pressed: true })).toHaveCount(0);
  await expect(end.getByRole("combobox")).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(field).toHaveValue(range);
  await trigger.click();
  await clearStart.click();
  await apply.click();
  await expect(field).toHaveValue("");
});

test("dates appear beside the headings without moving the calendars when the hint hides", async ({
  page,
}) => {
  const { field, trigger, panel, start, end, apply } = await openRequest(page);
  const trash = panel.getByTitle("Очистить календарь");
  const hint = end.getByText("Необязательно");
  const calendarTops = () =>
    panel
      .getByRole("table")
      .evaluateAll((tables) => tables.map((table) => table.getBoundingClientRect().top));
  await trigger.click();
  await expect(hint).toBeVisible();
  await expect(trash).toBeEnabled();
  await page.evaluate(() => document.fonts.ready);
  const initialTops = await calendarTops();
  await day(start, 30).click();
  await expect(trash).toBeEnabled();
  await expect(hint).toBeVisible();
  await day(end, 31).click();
  await expect(hint).toHaveCount(0);
  await expect(end.getByText(/31 дек/)).toBeVisible();
  for (const [heading, date] of [
    [start.getByText("Начало"), start.getByText(/30 дек/)],
    [end.getByText("Окончание"), end.getByText(/31 дек/)],
  ] as const) {
    const labelBox = await heading.boundingBox();
    const dateBox = await date.boundingBox();
    if (!labelBox || !dateBox) throw new Error("Missing calendar heading or date");
    expect(dateBox.x).toBeGreaterThan(labelBox.x + labelBox.width);
    expect(dateBox.y).toBeLessThan(labelBox.y + labelBox.height);
  }
  expect(await calendarTops()).toEqual(initialTops);
  await apply.click();
  await trigger.click();
  await trash.click();
  await expect(trash).toBeEnabled();
  await expect(hint).toBeVisible();
  await expect(panel.getByRole("button", { pressed: true })).toHaveCount(0);
  await expect(field).toHaveValue("30.12.2027–31.12.2027");
  await apply.click();
  await expect(field).toHaveValue("");
});

test("the end follows start month navigation without changing the selected dates", async ({
  page,
}) => {
  const { field, trigger, start, end, apply } = await openRequest(page, new Date(2027, 0, 2, 12));
  await trigger.click();
  const first = start.getByRole("combobox");
  const last = end.getByRole("combobox");
  const expectSameMonth = async () => expect(last).toHaveValue(await first.inputValue());
  await first.selectOption({ index: 3 });
  await expectSameMonth();
  await expect(last).toBeDisabled();
  await start.getByRole("button", { name: "Следующий месяц" }).click();
  await expectSameMonth();
  await day(start, 10).press("PageDown");
  await expectSameMonth();
  await day(start, 14).click();
  await day(end, 21).click();
  await end.getByRole("button", { name: "Следующий месяц" }).click();
  expect(await last.inputValue()).not.toBe(await first.inputValue());
  await start.getByRole("button", { name: "Предыдущий месяц" }).click();
  await expectSameMonth();
  await expect(day(end, 14)).toBeDisabled();
  await day(start, 1).press("PageDown");
  await expectSameMonth();
  await expect(day(end, 14)).toHaveAttribute("tabindex", "0");
  await apply.click();
  await expect(field).toHaveValue("14.06.2027–21.06.2027");
});

test("the reset button restores both months with or without a selection and respects the rolling limit", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 720 });
  const { trigger, panel, start, end, field } = await openRequest(page, new Date(2027, 0, 2, 12));
  await trigger.click();
  const reset = panel.getByRole("button", { name: "Очистить календарь" });
  const first = start.getByRole("combobox");
  const last = end.getByRole("combobox");
  const currentMonth = await first.inputValue();
  await expect(first.locator("option")).toHaveCount(13);
  await expect(first.locator("option").last()).toHaveText("январь 2028");
  await first.selectOption({ index: 12 });
  await expect(start.getByRole("button", { name: "Следующий месяц" })).toBeDisabled();
  await day(start, 31).press("ArrowRight");
  await expect(day(start, 31)).toBeFocused();
  await reset.click();
  await expect(first).toHaveValue(currentMonth);
  await day(start, 7).click();
  await last.selectOption({ index: 12 });
  await day(end, 31).click();
  await first.selectOption({ index: 1 });
  await reset.click();
  await expect(first).toHaveValue(currentMonth);
  await expect(last).toHaveValue(currentMonth);
  await expect(last).toBeDisabled();
  await expect(panel.getByRole("button", { pressed: true })).toHaveCount(0);
  expect(await panel.evaluate((n) => n.scrollTop)).toBe(0);
  await expect(field).toHaveValue("");
});

test("blank space and earlier end days do not dismiss or change the selection", async ({
  page,
}) => {
  const { field, trigger, panel, start, end, apply } = await openRequest(page);
  await trigger.click();
  await day(start, 30).click();
  await panel.click({ position: { x: 10, y: 10 } });
  await expect(panel).toBeVisible();
  await day(end, 31).click();
  const earlier = day(end, 29);
  await expect(earlier).toBeDisabled();
  // Use a real pointer on a disabled day. Locator.click would wait for it to be enabled.
  const box = await earlier.boundingBox();
  if (!box) throw new Error("Missing calendar day");
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(end.getByRole("button", { pressed: true })).toHaveText("31");
  await day(end, 30).click();
  await apply.click();
  await expect(field).toHaveValue("30.12.2027–30.12.2027");
  await trigger.click();
  for (const month of [start, end]) {
    await expect(month.getByRole("button", { pressed: true })).toHaveText("30");
  }
  await day(end, 31).click();
  await page.mouse.click(1, 1);
  await expect(panel).toBeHidden();
  await expect(field).toHaveValue("30.12.2027–30.12.2027");
});

test("calendar crosses the year boundary and never offers years after next year", async ({
  page,
}) => {
  const { trigger, panel, field, start, end, apply } = await openRequest(page);
  await trigger.click();
  await expect(start.locator("option")).toHaveCount(13);
  await expect(start.locator("option").last()).toHaveText("декабрь 2028");
  await expect(start.getByRole("button", { name: "Предыдущий месяц" })).toBeDisabled();
  await day(start, 31).click();
  await expect(end.getByRole("combobox")).toHaveValue(
    (await end.locator("option").first().getAttribute("value")) ?? "",
  );
  await expect(end.locator("option").first()).toHaveText("декабрь 2027");
  await end.getByRole("button", { name: "Следующий месяц" }).click();
  await end.getByRole("button", { name: "Следующий месяц" }).click();
  await day(end, 29).click();
  await apply.click();
  await expect(field).toHaveValue("31.12.2027–29.02.2028");
  await trigger.click();
  await expect(end.getByRole("button", { pressed: true })).toHaveText("29");
  await end.getByRole("button", { name: "Очистить дату окончания" }).click();
  await apply.click();
  await expect(field).toHaveValue("31.12.2027");
  await trigger.click();
  await start.getByRole("combobox").selectOption({ index: 12 });
  await expect(start.getByRole("button", { name: "Следующий месяц" })).toBeDisabled();
  await day(start, 31).click();
  await expect(end.locator("option")).toHaveCount(1);
  await day(end, 31).click();
  await panel.getByText("Применить").click();
  await expect(field).toHaveValue("31.12.2028–31.12.2028");
});

test("a typed range fits on narrow screens and follows the user into the separate form", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const { trigger, panel, field, start, end, apply } = await openRequest(page);
  await field.fill("06.06.2028 – 09.06.2028");
  await trigger.click();
  await expect(start.getByRole("button", { pressed: true })).toHaveText("6");
  await expect(end.getByRole("button", { pressed: true })).toHaveText("9");
  expect(await panel.evaluate((n) => n.scrollWidth <= n.clientWidth)).toBe(true);
  await apply.click();
  expect(await field.evaluate((n) => n.scrollWidth <= n.clientWidth)).toBe(true);
  await page.getByRole("banner").getByRole("button", { name: "Оформить заявку" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /Telegram/ })
    .click();
  await expect(page).toHaveURL("/montenegro/ru/account/request");
  await page.locator("main form summary").click();
  await expect(field).toHaveValue("06.06.2028–09.06.2028");
  await trigger.click();
  await day(start, 12).click();
  await expect(end.locator("button[aria-pressed=true]")).toHaveCount(0);
  await apply.click();
  await expect(field).toHaveValue("12.06.2028");
});
