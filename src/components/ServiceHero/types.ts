import type { StyleProps } from "@/shared/styles";

export type ServiceHeroProps = StyleProps<"root" | "copy" | "title" | "lead" | "image"> & {
  headingAs?: "h1" | "h2";
};
