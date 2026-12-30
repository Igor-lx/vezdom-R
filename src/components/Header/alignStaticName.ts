import type { RefCallback } from "react";
import { observeElementSizes } from "@/shared/dom";

// Only the visible name determines where the last anchor ends. Its column stays fixed.
export const alignStaticName: RefCallback<HTMLSpanElement> = (name) => {
  const header = name?.closest("header");
  if (!name || !header) return;
  return observeElementSizes(header, [
    { element: name, property: "--static-name-width", measure: "contentWidth" },
  ]);
};
