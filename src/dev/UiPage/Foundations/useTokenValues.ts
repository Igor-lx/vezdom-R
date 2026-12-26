import { useLayoutEffect, useState } from "react";
import type { TokenValues } from "./types";

// Образцы оформлены через var(). Здесь читаем только подписи, включая значения алиасов.
function readTokens(): TokenValues {
  const styles = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    Array.from(styles)
      .filter((name) => name.startsWith("--"))
      .map((name) => [name, styles.getPropertyValue(name).trim()]),
  );
}

function affectsTokens(record: MutationRecord) {
  const { target } = record;
  if (
    target === document.documentElement ||
    target instanceof HTMLStyleElement ||
    target.parentElement instanceof HTMLStyleElement
  )
    return true;
  return [...record.addedNodes, ...record.removedNodes].some(
    (node) =>
      node instanceof HTMLStyleElement ||
      (node instanceof HTMLLinkElement && node.rel === "stylesheet"),
  );
}

export function useTokenValues() {
  const [values, setValues] = useState(readTokens);
  useLayoutEffect(() => {
    // Vite заменяет текст стилей при сохранении SCSS. DevTools меняет style на :root.
    const observer = new MutationObserver((records) => {
      if (!records.some(affectsTokens)) return;
      const next = readTokens();
      setValues((previous) =>
        Object.keys(previous).length === Object.keys(next).length &&
        Object.keys(next).every((key) => previous[key] === next[key])
          ? previous
          : next,
      );
    });
    observer.observe(document.head, { subtree: true, childList: true, characterData: true });
    observer.observe(document.documentElement, { attributeFilter: ["style", "class"] });
    return () => observer.disconnect();
  }, []);
  return values;
}
