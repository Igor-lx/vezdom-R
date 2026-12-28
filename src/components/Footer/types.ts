import type { ReactNode } from "react";
import type { HomeLinkRef } from "@/components/BrandLink/types";
import type { LanguageProps } from "@/shared/config/types";
import type { StyleProps } from "@/shared/styles";
import type { ContactListProps } from "@/components/ContactList/types";

export type FooterLanguagesProps = LanguageProps &
  StyleProps<"languages" | "wide" | "title" | "item" | "toggle" | "links" | "check">;
export type FooterProps = Omit<ContactListProps, "showSocial"> &
  CabinetLinksProps &
  FooterLanguagesProps & { children?: ReactNode; homeLinkRef?: HomeLinkRef } & StyleProps<
    | "footer"
    | "inner"
    | "sections"
    | "column"
    | "navigation"
    | "information"
    | "contactColumn"
    | "meta"
    | "identity"
    | "brand"
    | "copyright"
  >;
export type CabinetLinksProps = StyleProps<"item">;
