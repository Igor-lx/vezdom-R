import type { SizeBinding } from "./types";

// Each binding owns its CSS property until the observer is disconnected.
export function observeElementSizes(host: HTMLElement, bindings: readonly SizeBinding[]) {
  function write({ property }: SizeBinding, size: number) {
    const value = `${size}px`;
    if (host.style.getPropertyValue(property) !== value) host.style.setProperty(property, value);
  }

  // Scroll restoration needs the outer heights before the first observer delivery.
  // Read all boxes before changing any style that might affect layout.
  const heights = bindings
    .filter(({ measure }) => measure === "borderHeight")
    .map((binding) => ({ binding, height: binding.element.getBoundingClientRect().height }));
  for (const { binding, height } of heights) write(binding, height);

  function onResize(entries: ResizeObserverEntry[]) {
    for (const entry of entries) {
      const binding = bindings.find(({ element }) => element === entry.target);
      if (!binding) continue;
      const size =
        binding.measure === "contentWidth"
          ? entry.contentRect.width
          : (entry.borderBoxSize?.[0]?.blockSize ?? entry.target.getBoundingClientRect().height);
      write(binding, size);
    }
  }

  const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(onResize);
  for (const { element, measure } of bindings) {
    observer?.observe(element, { box: measure === "borderHeight" ? "border-box" : "content-box" });
  }

  return () => {
    observer?.disconnect();
    for (const { property } of bindings) host.style.removeProperty(property);
  };
}
