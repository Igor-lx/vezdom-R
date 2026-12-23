import i18n from "i18next";
import type { Language } from "@/shared/config/routes";
import ru from "./ru.json";
import en from "./en.json";
import me from "./me.json";

export function registerDevTranslations() {
  const resources = { ru, en, me } satisfies Record<Language, typeof ru>;
  for (const [language, labels] of Object.entries(resources)) {
    i18n.addResourceBundle(language, "dev", labels);
  }
}
