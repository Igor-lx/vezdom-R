import type { RefCallback } from "react";

// Only the visible name determines where the last anchor ends. Its column stays fixed.
export const alignStaticName: RefCallback<HTMLSpanElement> = (name) => {
  const header = name?.closest("header");
  if (!name || !header || typeof ResizeObserver === "undefined") return;

  const observer = new ResizeObserver(([entry]) => {
    if (entry) header.style.setProperty("--static-name-width", `${entry.contentRect.width}px`);
  });
  observer.observe(name);
  return () => {
    observer.disconnect();
    header.style.removeProperty("--static-name-width");
  };
};
