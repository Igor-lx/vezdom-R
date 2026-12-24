import type { ReactNode } from "react";
import type { HomeLinkRef } from "@/components/BrandLink/types";
import type { StyleProps } from "@/shared/styles";
import type { LanguageProps } from "@/shared/config/routes";

export type AudienceLinkProps = StyleProps<"audience">;
type PageLinksStyles = StyleProps<"pageLinks" | "navLink">;
export type PageLinksProps = PageLinksStyles & { before?: ReactNode };
export type HeaderNavProps = AudienceLinkProps &
  PageLinksStyles &
  StyleProps<"navigation" | "separator">;
export type HeaderProps = HeaderNavProps &
  StyleProps<"bar" | "inner" | "brand" | "actions"> & {
    homeLinkRef?: HomeLinkRef;
    session: ReactNode;
  };
export type LanguageMenuProps = LanguageProps &
  StyleProps<"icon" | "root" | "label" | "trigger" | "arrow" | "options" | "link" | "check">;
