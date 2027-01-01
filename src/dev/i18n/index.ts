import i18n from "i18next";
import { createDevelopmentGlossary, languageCodes } from "@/shared/i18n/glossary";
import { localize } from "@/shared/i18n/localize";
import type { Language } from "@/shared/i18n/types";

const development = createDevelopmentGlossary();
export function devResourcesFor(lang: Language, source = development) {
  const { profiles, modes, sources, telegramStates, ...labels } = source;
  return {
    ...localize(labels, lang),
    profiles: localize(profiles, lang),
    telegramStates: localize(telegramStates, lang),
    modes: localize(modes, lang),
    sources: localize(sources, lang),
  };
}
export function registerDevTranslations() {
  for (const language of languageCodes)
    if (!i18n.hasResourceBundle(language, "dev"))
      i18n.addResourceBundle(language, "dev", devResourcesFor(language));
}
