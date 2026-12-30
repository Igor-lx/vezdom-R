import type { StyleProps } from "@/shared/styles";
import type { TermKey } from "@/shared/i18n/types";
import type { IllustratedItem } from "../showcase.types";

export type AboutServiceProps = StyleProps<
  "root" | "intro" | "title" | "details" | "item" | "heading" | "description"
> & { id?: string; title?: TermKey; intro?: TermKey; details?: readonly IllustratedItem[] };
