import type { StyleProps } from "@/shared/styles";

export type PageTitleProps = { children: string; showBreadcrumbs?: boolean } & StyleProps<
  "title" | "breadcrumbs"
>;
export type PageBreadcrumbsProps = { current: string } & StyleProps<"root">;
