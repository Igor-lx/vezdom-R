import type { services } from "@/shared/config/services";
import type { pages, PageId } from "@/shared/config/routes";
import type { TermKey } from "@/shared/i18n/types";
import type { StyleProps } from "@/shared/styles";
import type { sections } from "./catalog";

type ServiceSlug = (typeof services)[number]["slug"];
export type CatalogIcons = Record<ServiceSlug | "car-rental", string>;
type DirectPage = {
  [K in PageId]: (typeof pages)[K] extends `${string}:${string}` ? never : K;
}[PageId];
export type CatalogSection = keyof typeof sections;
export type CatalogItem = { section: CatalogSection } & (
  | { id: ServiceSlug }
  | { id: string; icon: string; page: DirectPage; label: TermKey; description: TermKey }
);
export type ServiceCatalogProps = StyleProps<
  "root" | "title" | "groups" | "sectionLabel" | "card" | "cardIcon"
> & {
  id?: string;
  items?: readonly CatalogItem[];
};
