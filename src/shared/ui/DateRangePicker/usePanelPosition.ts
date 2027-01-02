import { focusWithoutScroll } from "@/shared/focus";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import type { PanelProps } from "./types";

// The native popover is in the top layer; its coordinates are viewport-relative.
export function usePanelPosition(trigger: PanelProps["trigger"], panel: PanelProps["panel"]) {
  useIsomorphicLayoutEffect(() => {
    const button = trigger.current;
    const element = panel.current;
    if (!button || !element) return;
    const position = () => {
      const anchor = button.getBoundingClientRect();
      const { clientWidth, clientHeight } = document.documentElement;
      const gap = parseFloat(getComputedStyle(element).getPropertyValue("--calendar-gap"));
      const lastTop = clientHeight - element.offsetHeight - gap;
      const lastLeft = clientWidth - element.offsetWidth - gap;
      const above = anchor.top - element.offsetHeight - gap;
      const below = anchor.bottom + gap;
      const top =
        below <= lastTop ? below : above >= gap ? above : (clientHeight - element.offsetHeight) / 2;
      const left = Math.max(gap, Math.min(lastLeft, anchor.right - element.offsetWidth / 2));
      element.style.setProperty("top", top + "px");
      element.style.setProperty("left", left + "px");
    };
    position();
    focusWithoutScroll(element.querySelector<HTMLButtonElement>('button[tabindex="0"]'));
    // Keep navigation buttons under the pointer when the new month has a different row count.
    const observer = new ResizeObserver(() => {
      const gap = parseFloat(getComputedStyle(element).getPropertyValue("--calendar-gap"));
      const limit = document.documentElement.clientHeight - element.offsetHeight - gap;
      if (element.offsetTop > limit) element.style.setProperty("top", Math.max(gap, limit) + "px");
    });
    observer.observe(element);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position);
    };
  }, [trigger, panel]);
}
