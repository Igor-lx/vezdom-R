import type { StyleProps } from "@/shared/styles";
import type { IllustratedItem } from "../showcase.types";

export type HowItWorksProps = StyleProps<
  "root" | "title" | "steps" | "step" | "marker" | "heading" | "description"
> & { id?: string; steps?: readonly IllustratedItem[] };
