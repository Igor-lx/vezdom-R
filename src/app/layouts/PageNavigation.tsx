import { useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { pagePath } from "@/shared/config/locale";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import type { PageNavigationProps } from "./types";

export function PageNavigation({ main }: PageNavigationProps) {
  const location = useLocation();
  const action = useNavigationType();
  const current = pagePath(location.pathname);
  const previous = useRef(current);

  // Measure before ScrollRestoration, including direct links where the browser
  // looked for the fragment before React mounted the page.
  useIsomorphicLayoutEffect(() => {
    const layout = main.current?.parentElement;
    const header = layout?.querySelector(":scope > header");
    const footer = layout?.querySelector(":scope > footer");
    if (!layout || !header || !footer || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const headerHeight = header.getBoundingClientRect().height;
      const footerHeight = footer.getBoundingClientRect().height;
      layout.style.setProperty("--header-height", `${headerHeight}px`);
      layout.style.setProperty("--footer-height", `${footerHeight}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header, { box: "border-box" });
    observer.observe(footer, { box: "border-box" });
    return () => {
      observer.disconnect();
      layout.style.removeProperty("--header-height");
      layout.style.removeProperty("--footer-height");
    };
  }, [main]);

  useIsomorphicLayoutEffect(() => {
    const content = main.current;
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (!content) return;
    // History restores a saved position. Animate only explicit section visits.
    const anchored = !!target && content.contains(target);
    content.toggleAttribute("data-smooth-anchor", action !== "POP" && anchored);
    if (!anchored) {
      // Keep the last section's scroll room while the same page is translated.
      if (previous.current !== current) content.removeAttribute("data-anchored");
      return;
    }
    content.setAttribute("data-anchored", "");

    // On a cold load, web fonts can reflow both the page and its footer.
    // Only correct a shift within the first line, preserving manual scrolling.
    if (location.key !== "default" || !document.fonts) return;
    let active = true;
    void document.fonts.ready.then(() => {
      if (!active) return;
      const style = getComputedStyle(target);
      const gap = Math.abs(target.getBoundingClientRect().top - parseFloat(style.scrollMarginTop));
      if (gap >= 1 && gap < parseFloat(style.lineHeight)) {
        target.scrollIntoView({ block: "start", behavior: "instant" });
      }
    });
    return () => {
      active = false;
    };
  }, [action, current, location.hash, location.key, main]);

  useIsomorphicLayoutEffect(() => {
    const changed = previous.current !== current;
    previous.current = current;
    // Only a new page visit moves focus. History traversal and automatic
    // redirects (including a cabinet reload after session loss) leave it alone.
    if (!changed || action !== "PUSH" || location.hash) return;
    // The persistent header switch and logos deliberately retain keyboard focus.
    if (!document.activeElement?.closest("header")) main.current?.focus({ preventScroll: true });
  }, [action, current, location.hash, main]);

  return null;
}
