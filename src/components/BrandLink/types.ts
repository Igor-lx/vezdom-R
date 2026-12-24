import type { RefObject } from "react";
import type { StyleProps } from "@/shared/styles";

export type HomeLinkRef = RefObject<HTMLAnchorElement | null>;

export type BrandLinkProps = StyleProps<"root" | "mark" | "light" | "dark"> & {
  background: "light" | "dark";
  ref?: HomeLinkRef;
  focusTarget?: HomeLinkRef;
};
