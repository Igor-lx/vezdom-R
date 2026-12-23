import type { StyleProps } from "@/shared/styles";
import type { LanguageProps } from "@/shared/config/routes";

export type RootLayoutProps = StyleProps<"layout" | "main">;
export type SiteLayoutProps = LanguageProps & RootLayoutProps;
export type AppErrorProps = StyleProps<"main">;
export type ExampleLinkProps = { to: string } & StyleProps<"root">;
