import type { ReactNode } from "react";
import type { HomeLinkRef } from "@/components/BrandLink/types";
import type { StyleProps } from "@/shared/styles";
import type { Country, LanguageProps } from "@/shared/config/types";

export type AudienceLinkProps = StyleProps<"audience">;
type PageLinksStyles = StyleProps<"pageLinks" | "navLink">;
export type PageLinksProps = PageLinksStyles & { before?: ReactNode };
export type HeaderNavProps = AudienceLinkProps &
  PageLinksStyles &
  StyleProps<"navigation" | "separator">;
export type HeaderProps = HeaderNavProps &
  HeaderActionProps &
  StyleProps<"bar" | "inner" | "brand" | "actions" | "utility" | "locale"> & {
    homeLinkRef?: HomeLinkRef;
    session: ReactNode;
  };
export type HeaderActionProps = StyleProps<"primary">;
type LocaleMenuStyles = StyleProps<
  "icon" | "root" | "label" | "trigger" | "arrow" | "options" | "link" | "check"
>;

export type LanguageMenuProps = LanguageProps & LocaleMenuStyles;
export type CountryMenuProps = { country: Country } & LocaleMenuStyles &
  StyleProps<"name" | "code">;
