import type { ReactNode } from "react";
import type { StyleProps } from "@/shared/styles";

export type InformationStyles = StyleProps<"title" | "breadcrumbs" | "content">;
export type InformationLayoutProps = InformationStyles & {
  heading: string;
  children: ReactNode;
};
