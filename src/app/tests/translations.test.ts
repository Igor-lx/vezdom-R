import type { TranslationTree } from "./types";
import { expect, it } from "vitest";
import type { TermKey } from "@/shared/i18n/types";
import { initI18n, resourcesFor } from "@/shared/i18n";
import {
  words,
  createGlossary,
  createDevelopmentGlossary,
  languageCodes,
} from "@/shared/i18n/glossary";
import { devResourcesFor } from "@/dev/i18n";
import { href } from "@/shared/config/routes";
import { defaultLocale } from "@/shared/config/locale";
import i18n from "i18next";

function signature(dictionary: TranslationTree): unknown {
  return Object.fromEntries(
    Object.entries(dictionary).map(([key, value]) => {
      if (typeof value === "string") {
        expect(value.trim()).not.toBe("");
        return [key, (value.match(/{{[^}]+}}|<\/?\w+>/g) ?? []).sort()];
      }
      return [key, signature(value as TranslationTree)];
    }),
  );
}

it("keeps application and development translations, placeholders and inline tags in sync", () => {
  for (const getResources of [resourcesFor, devResourcesFor]) {
    const original = signature(getResources(defaultLocale.lang));
    for (const lang of languageCodes) expect(signature(getResources(lang))).toEqual(original);
  }
});
it("keeps demo notices out of all public translations", () => {
  for (const lang of languageCodes) {
    const copy = JSON.stringify(resourcesFor(lang));
    expect(copy).not.toMatch(/демо|\bdemo\b|\bprobn[aioe]\b/iu);
  }
});
it("changes all English role labels from one entry without touching routes or other locales", () => {
  const source = createGlossary({
    ...words,
    en: { ...words.en, provider: { one: "partner", many: "partners", short: "partner" } },
  });
  const { translation, terms } = resourcesFor("en", source);
  const dev = devResourcesFor("en", createDevelopmentGlossary(source));
  expect(translation.forProviders).toBe("For partners");
  expect(translation.provider).toBe("Partner dashboard");
  expect(translation.profile).toBe("Partner profile");
  expect(dev.profiles.provider).toBe("Partner");
  for (const labels of [translation, terms, dev.profiles])
    expect(Object.values(labels).join(" ")).not.toMatch(/provider/i);
  expect(resourcesFor("ru", source)).toEqual(resourcesFor("ru"));
  expect(resourcesFor("me", source)).toEqual(resourcesFor("me"));
  expect(href("forProviders", { country: "montenegro", lang: "en" })).toBe(
    "/montenegro/en/partners",
  );
  expect(href("provider", { country: "montenegro", lang: "en" })).toBe("/montenegro/en/provider");
});
it("shares support actions and profile labels across pages and demo scenarios", () => {
  const source = createGlossary({
    ...words,
    ru: { ...words.ru, support: { one: "служба заботы", with: "службой заботы" } },
    en: { ...words.en, support: "help desk" },
    me: { ...words.me, support: { one: "pomoć", object: "pomoć" } },
  });
  const development = createDevelopmentGlossary(source);
  for (const lang of ["ru", "en", "me"] as const) {
    const { terms } = resourcesFor(lang, source);
    const { profiles } = devResourcesFor(lang, development);
    expect(terms["support.contact"]).not.toBe(resourcesFor(lang).terms["support.contact"]);
    expect(source.translation.support[lang]).toBe(terms["support.contact"]);
    expect(source.translation.providerSupport[lang]).toBe(terms["support.contact"]);
    expect(terms["faq.cancel.answer"]).toContain(terms["support.contact"]);
    expect(terms["profile.help"].toLowerCase()).toContain(
      lang === "en" ? source.forms.en.support : source.forms[lang].support.one,
    );
    expect(terms["profile.label"]).toBe(terms["profile.title"] + ":");
    for (const status of ["pending", "suspended"] as const)
      expect(profiles[status]).toContain(terms[`profile.${status}`].toLowerCase());
  }
});
it("resolves the original flat glossary keys alongside page and service labels", async () => {
  await initI18n("ru");
  for (const lang of languageCodes) {
    await i18n.changeLanguage(lang);
    const { terms, translation, services } = resourcesFor(lang);
    expect(i18n.t("forProviders")).toBe(translation.forProviders);
    for (const key of Object.keys(terms) as TermKey[])
      expect(i18n.t(key, { ns: "terms" })).toBe(terms[key]);
    expect(i18n.t("cleaning", { ns: "services" })).toBe(services.cleaning);
  }
  await i18n.changeLanguage("ru");
});

it("keeps country names out of market-neutral copy and identifies Montenegro in the company introduction", () => {
  for (const lang of ["ru", "en", "me"] as const) {
    const { countries, terms, translation, services } = resourcesFor(lang);
    const { "company.intro": introduction, ...neutralTerms } = terms;
    expect(introduction).toContain({ ru: "Черногории", en: "Montenegro", me: "Crnoj Gori" }[lang]);
    const copy = [
      ...Object.values(neutralTerms),
      ...Object.values(translation),
      ...Object.values(services),
    ].join("\n");
    for (const name of Object.values(countries)) expect(copy).not.toContain(name);
    expect(copy).not.toMatch(/Черногории|Crnoj Gori/i);
  }
});
