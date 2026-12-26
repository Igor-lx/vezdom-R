import type { Language } from "../src/shared/config/types";
import type { Page } from "@playwright/test";
import { glossary } from "../src/shared/i18n/glossary";

export function sectionMenu(page: Page, lang: Language = "ru") {
  return page.getByRole("banner").getByRole("button", {
    name: new RegExp("^" + glossary.translation.siteSection[lang] + " "),
  });
}

export async function chooseSection(page: Page, name: string, lang?: Language) {
  await sectionMenu(page, lang).click();
  await page.getByRole("banner").getByRole("link", { name, exact: true }).click();
}
