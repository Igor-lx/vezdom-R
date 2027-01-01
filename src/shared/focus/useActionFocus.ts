import { useCallback, useRef } from "react";
import { focusWithoutScroll } from "./focusWithoutScroll";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";

// The original trigger may have been disabled or replaced while the action was pending.
// Leave native dialog restoration and any new user-selected focus intact.
export function useActionFocus(waiting: boolean) {
  const actionRef = useRef<HTMLButtonElement>(null);
  const requested = useRef(false);
  useIsomorphicLayoutEffect(() => {
    if (waiting || !requested.current) return;
    requested.current = false;
    if (document.activeElement === document.body) focusWithoutScroll(actionRef.current);
  });
  const requestFocus = useCallback(() => {
    requested.current = true;
  }, []);
  return { actionRef, requestFocus };
}
