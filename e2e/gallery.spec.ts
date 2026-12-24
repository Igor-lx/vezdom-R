import { expect, test } from "@playwright/test";

test("the gallery opens with both surfaces and lists every root variable without jump links", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/montenegro/ru/dev/ui");
  await expect(page.getByRole("main").getByRole("heading", { level: 2 })).toHaveText([
    "Палитра",
    "Интерактивные примеры",
    "Состояния кнопок",
    "Цвета интерфейса",
    "Типографика",
    "Размеры и эффекты",
  ]);
  await expect(page.locator('main a[href^="#"]')).toHaveCount(0);
  const tokens = await page.evaluate(() =>
    Array.from(getComputedStyle(document.documentElement))
      .filter((name) => name.startsWith("--"))
      .sort(),
  );
  const labels = (await page.locator("main code").allTextContents()).join(" ").match(/--[\w-]+/g);
  expect(labels?.sort()).toEqual(tokens);
});

test("style edits update samples, real controls and captions without resetting input", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/montenegro/ru/dev/ui");
  const input = page.getByLabel("Имя", { exact: true });
  await input.fill("Ирина");
  const css = await page.addStyleTag({
    content: `:root {
    --primary: #123456;
    --button-hover: #345678;
    --link-hover: #654321;
    --link-dark-hover: #fedcba;
    --font-heading: Georgia, serif;
  }`,
  });
  const palette = page.locator("#palette");
  await expect(page.locator("#colours")).toContainText("#345678");
  await expect(page.locator("h1")).toHaveCSS("font-family", "Georgia, serif");
  await expect(page.locator("#typography")).toContainText("Georgia, serif");
  const normal = page.getByRole("group", { name: "Обычный вид" });
  const hover = page.getByRole("group", { name: "Наведение" });
  await expect(normal.getByRole("button", { name: "Основная" })).toHaveCSS(
    "background-color",
    "rgb(18, 52, 86)",
  );
  await expect(hover.getByRole("button", { name: "Основная" })).toHaveCSS(
    "background-color",
    "rgb(52, 86, 120)",
  );
  for (const name of ["Основная", "Контурная", "Текстовая", "Опасная"]) {
    const actual = normal.getByRole("button", { name });
    const preview = hover.getByRole("button", { name });
    await actual.hover();
    for (const prop of ["background-color", "color", "border-color", "text-decoration-line"]) {
      await expect(actual).toHaveCSS(
        prop,
        await preview.evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop),
      );
    }
  }
  const links = palette.getByText("Ссылка", { exact: true });
  const previews = palette.getByText("Ссылка при наведении");
  for (const [index, color] of ["rgb(101, 67, 33)", "rgb(254, 220, 186)"].entries()) {
    await links.nth(index).hover();
    await expect(links.nth(index)).toHaveCSS("color", color);
    await expect(previews.nth(index)).toHaveCSS("color", color);
  }
  const footerLink = page.getByRole("contentinfo").getByRole("link", { name: "Заказчикам" });
  await footerLink.hover();
  await expect(footerLink).toHaveCSS("color", "rgb(254, 220, 186)");
  await css.evaluate((node) => {
    node.parentNode?.removeChild(node);
  });
  await expect(page.locator("#colours")).not.toContainText("#345678");
  await expect(input).toHaveValue("Ирина");
});
