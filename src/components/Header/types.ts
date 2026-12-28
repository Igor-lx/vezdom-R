import type { ReactNode } from "react";
import type { HomeLinkRef } from "@/components/BrandLink/types";
import type { StyleProps } from "@/shared/styles";
import type { Country, LanguageProps } from "@/shared/config/types";
import type { ProfileAction } from "./model/types";

export type HeaderNavProps = StyleProps<
  "navigation" | "pageLinks" | "navLink" | "navSeparator" | "homeSeparator"
>;
export type HeaderProps = HeaderNavProps &
  HeaderActionProps &
  StyleProps<
    | "bar"
    | "inner"
    | "pageActions"
    | "brand"
    | "actions"
    | "utility"
    | "locale"
    | "region"
    | "section"
    | "separator"
  > & {
    homeLinkRef?: HomeLinkRef;
    session: ReactNode;
  };
type ProfileControlProps = StyleProps<"profileLink" | "profileActionLabel">;
type ProfileStatusStyles = StyleProps<"profileStatus" | "profileLabel" | "statusTrigger">;
export type ProfileStatusProps = ProfileStatusStyles & { action: ProfileAction };
export type ProfileHelpProps = StyleProps<"root" | "content" | "list" | "help" | "support"> & {
  onClose: () => void;
};
export type HeaderActionProps = ProfileControlProps &
  ProfileStatusStyles &
  StyleProps<"primary" | "profileGroup">;
type LocaleMenuStyles = StyleProps<
  "icon" | "root" | "label" | "trigger" | "arrow" | "options" | "link" | "check"
>;

export type CabinetMenuProps = LocaleMenuStyles & StyleProps<"cabinet" | "caption">;
export type AudienceMenuProps = LocaleMenuStyles & StyleProps<"audience">;
export type LanguageMenuProps = LanguageProps & LocaleMenuStyles & StyleProps<"language">;
export type CountryMenuProps = { country: Country } & LocaleMenuStyles &
  StyleProps<"name" | "code">;
