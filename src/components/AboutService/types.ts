import type { StyleProps } from "@/shared/styles";

export type AboutServiceProps = StyleProps<
  "root" | "intro" | "title" | "details" | "item" | "heading" | "description"
> & { id?: string };
