import "i18next";
import type { resourcesFor } from "@/shared/i18n";
import type { devResourcesFor } from "@/dev/i18n";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: ReturnType<typeof resourcesFor> & { dev: ReturnType<typeof devResourcesFor> };
  }
}
