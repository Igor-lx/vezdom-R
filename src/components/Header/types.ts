import type { StyleProps } from "@/shared/styles";
import type { LanguageProps } from "@/shared/config/routes";

export type HeaderNavProps = StyleProps<"navigation" | "navLink">;
export type HeaderProps = StyleProps<"bar" | "inner" | "brand" | "actions">;
export type LanguageLinksProps = LanguageProps & StyleProps<"link" | "check">;
export type LanguageMenuProps = LanguageProps &
  StyleProps<"icon" | "root" | "label" | "trigger" | "arrow" | "options" | "link" | "check">;
