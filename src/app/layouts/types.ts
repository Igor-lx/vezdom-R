import type { StyleProps } from "@/shared/styles";
import type { ResolvedLocale } from "@/shared/config/types";

export type RootLayoutProps = StyleProps<"layout" | "main">;
export type SiteLayoutProps = { locale: ResolvedLocale } & RootLayoutProps;
export type AppErrorProps = StyleProps<"main">;
export type ExampleLinkProps = { to: string } & StyleProps<"root">;
