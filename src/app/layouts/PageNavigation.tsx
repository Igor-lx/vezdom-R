import { useRef } from "react";
import { ScrollRestoration, useLocation, useNavigationType } from "react-router-dom";
import { pageIdentity } from "@/shared/config/locale";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import type { PageNavigationProps } from "./types";

export function PageNavigation({ main }: PageNavigationProps) {
  const location = useLocation();
  const action = useNavigationType();
  const current = pageIdentity(location.pathname);
  const previous = useRef(current);

  useIsomorphicLayoutEffect(() => {
    const changed = previous.current !== current;
    previous.current = current;
    if (!changed || action === "POP" || location.hash) return;
    // The persistent header switch and logos deliberately retain keyboard focus.
    if (!document.activeElement?.closest("header")) main.current?.focus({ preventScroll: true });
  }, [action, current, location.hash, main]);

  return <ScrollRestoration />;
}
