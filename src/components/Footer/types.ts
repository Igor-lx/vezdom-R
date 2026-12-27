import type { ReactNode } from "react";
import type { HomeLinkRef } from "@/components/BrandLink/types";
import type { LanguageProps } from "@/shared/config/types";
import type { StyleProps } from "@/shared/styles";
import type { ButtonProps } from "@/shared/ui";

export type SocialChannel = "whatsapp" | "telegram" | "instagram";
type ContactActions = { onSocialClick?: Partial<Record<SocialChannel, ButtonProps["onClick"]>> };
type ContactStyles = StyleProps<"contacts" | "item" | "social" | "address">;
export type ContactListProps = ContactActions & ContactStyles;
export type FooterLanguagesProps = LanguageProps &
  StyleProps<"languages" | "wide" | "title" | "item" | "toggle" | "links" | "check">;
export type FooterProps = ContactActions &
  ContactStyles &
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
