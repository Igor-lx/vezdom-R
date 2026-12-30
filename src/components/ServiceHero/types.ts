import type { StyleProps } from "@/shared/styles";
import type { TermKey } from "@/shared/i18n/types";

export type HeroContent = {
  title: TermKey;
  lead: TermKey;
  photo: string;
  smallPhoto: string;
  alt: TermKey;
};

export type ServiceHeroProps = StyleProps<"root" | "copy" | "title" | "lead" | "image"> & {
  headingAs?: "h1" | "h2";
  content?: HeroContent;
};
