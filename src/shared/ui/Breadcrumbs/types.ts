import type { ReactNode } from "react";
import type { StyleProps } from "@/shared/styles";

export type Breadcrumb = { id?: string; to: string; label: ReactNode };
export type BreadcrumbsProps = {
  "aria-label": string;
  ancestors: readonly Breadcrumb[];
  current: ReactNode;
  separator?: ReactNode;
} & StyleProps<"root" | "list" | "item" | "link" | "separator" | "current">;
