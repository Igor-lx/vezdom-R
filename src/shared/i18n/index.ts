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
export function initI18n() {
  return i18n
    .use(initReactI18next)
    .init({ resources, lng: "ru", fallbackLng: "ru", interpolation: { escapeValue: false } });
}
