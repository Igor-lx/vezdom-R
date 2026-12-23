import type { StyleProps } from "@/shared/styles";

export type PageTitleProps = { children: string; showBreadcrumbs?: boolean } & StyleProps<
  "title" | "country" | "breadcrumbs"
>;
export type PageBreadcrumbsProps = { current: string } & StyleProps<"root">;
export type PageCountryProps = StyleProps<"root">;
