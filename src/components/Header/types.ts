import type { StyleProps } from "@/shared/styles";
import type { LanguageProps } from "@/shared/config/routes";

export type HeaderNavProps = LanguageProps & StyleProps<"navigation" | "navLink">;
export type HeaderProps = LanguageProps & StyleProps<"bar" | "inner" | "brand" | "actions">;
export type LanguageLinksProps = LanguageProps & StyleProps<"link" | "check">;
export type LanguageMenuProps = LanguageProps &
  StyleProps<"icon" | "root" | "label" | "trigger" | "arrow" | "options" | "link" | "check">;
