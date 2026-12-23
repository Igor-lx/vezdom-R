import "i18next";
import type translation from "@/shared/i18n/ru.json";
import type dev from "@/dev/i18n/ru.json";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: { translation: typeof translation; dev: typeof dev };
  }
}
