import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { defaultLocale } from "../config/locale";
import { glossary, languageCodes } from "./glossary";
import { localize } from "./localize";
import type { Language, Resources } from "./types";

export function resourcesFor(lang: Language, source = glossary) {
  return {
    translation: localize(source.translation, lang),
    terms: localize(source.terms, lang),
    cities: localize(source.cityNames, lang),
    countries: localize(source.countryNames, lang),
    services: localize(source.serviceNames, lang),
  } satisfies Resources[Language];
}
// languageCodes содержит все ключи языков глоссария.
const resources = Object.fromEntries(
  languageCodes.map((lang) => [lang, resourcesFor(lang)]),
) as Resources;
// The error screen also needs text if startup fails before React is mounted.
export function errorLabels(language: Language) {
  const { appError, retry } = resources[language].translation;
  return { appError, retry };
}

export function initI18n(lng: Language) {
  return i18n.use(initReactI18next).init({
    resources,
    ns: Object.keys(resources[defaultLocale.lang]),
    defaultNS: "translation",
    lng,
    fallbackLng: defaultLocale.lang,
    interpolation: { escapeValue: false },
  });
}
