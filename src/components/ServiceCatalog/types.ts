import type { services } from "@/shared/config/services";
import type { TermKey } from "@/shared/i18n/types";
import type { StyleProps } from "@/shared/styles";
import type { sections } from "./catalog";

type ServiceSlug = (typeof services)[number]["slug"];
export type CatalogSection = keyof typeof sections;
export type CatalogItem = { section: CatalogSection } & (
  | { id: ServiceSlug }
  | { id: "car-rental"; page: "rentals"; label: TermKey }
);
export type ServiceCatalogProps = StyleProps<"root" | "title" | "groups" | "sectionLabel" | "card"> & {
  id?: string;
  items?: readonly CatalogItem[];
};
