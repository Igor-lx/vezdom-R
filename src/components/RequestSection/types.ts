import type { ReactNode } from "react";
import type { StyleProps } from "@/shared/styles";

export type RequestSectionProps = StyleProps<
  "root" | "intro" | "title" | "description" | "panel"
> & {
  id?: string;
  headingAs?: "h1" | "h2";
  children?: ReactNode;
};
