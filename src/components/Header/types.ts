import type { HomeLinkRef } from "@/components/BrandLink/types";
import type { StyleProps } from "@/shared/styles";
import type { LanguageProps } from "@/shared/config/routes";

export type HeaderNavProps = StyleProps<"navigation" | "navLink">;
export type HeaderProps = StyleProps<"bar" | "inner" | "brand" | "actions"> & {
  homeLinkRef?: HomeLinkRef;
};
export type LanguageMenuProps = LanguageProps &
  StyleProps<"icon" | "root" | "label" | "trigger" | "arrow" | "options" | "link" | "check">;
