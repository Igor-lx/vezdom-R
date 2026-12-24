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

export function useTokenValues() {
  const [values, setValues] = useState(readTokens);
  useLayoutEffect(() => {
    // Vite заменяет текст стилей при сохранении SCSS. DevTools меняет style на :root.
    const observer = new MutationObserver(() => setValues(readTokens()));
    observer.observe(document.head, { subtree: true, childList: true, characterData: true });
    observer.observe(document.documentElement, { attributeFilter: ["style", "class"] });
    return () => observer.disconnect();
  }, []);
  return values;
}
