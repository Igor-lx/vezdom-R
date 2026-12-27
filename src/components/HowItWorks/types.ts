import type { StyleProps } from "@/shared/styles";

export type HowItWorksProps = StyleProps<
  "root" | "title" | "steps" | "step" | "marker" | "heading" | "description"
> & { id?: string };
