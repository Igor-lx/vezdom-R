import type { RefObject } from "react";
export type PageNavigationProps = { main: RefObject<HTMLElement | null> };
import type { StyleProps } from "@/shared/styles";
import type { PageAccess } from "@/shared/navigation/types";
import type { ResolvedLocale, PageId } from "@/shared/config/types";

export type RootLayoutProps = StyleProps<"layout" | "country" | "main">;
export type SiteLayoutProps = { locale: ResolvedLocale } & RootLayoutProps;
export type AppErrorProps = StyleProps<"main">;
export type ExampleLinkProps = { to: string } & StyleProps<"root">;

export type ProtectedPageProps = {
  id: Exclude<PageId, "service">;
  access: Exclude<PageAccess, "public">;
};
