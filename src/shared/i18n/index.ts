import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import ru from "./ru.json";
import en from "./en.json";
import me from "./me.json";
import type { Language } from "../config/routes";

const resources: Record<Language, { translation: typeof ru }> = {
  ru: { translation: ru },
  en: { translation: en },
  me: { translation: me },
};
// The error screen also needs text if startup fails before React is mounted.
export function errorLabels(language: Language) {
  const { appError, retry } = resources[language].translation;
  return { appError, retry };
}

export function initI18n(lng: Language) {
  return i18n
    .use(initReactI18next)
    .init({ resources, lng, fallbackLng: "ru", interpolation: { escapeValue: false } });
}
