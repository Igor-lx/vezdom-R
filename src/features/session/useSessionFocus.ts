import { useCallback, useRef } from "react";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";

// A disabled button loses focus, and email sign-in replaces registration with static text.
// Leave native dialog restoration and any new user-selected focus intact.
export function useSessionFocus(waiting: boolean) {
  const actionRef = useRef<HTMLButtonElement>(null);
  const requested = useRef(false);
  useIsomorphicLayoutEffect(() => {
    if (waiting || !requested.current) return;
    requested.current = false;
    if (document.activeElement === document.body) actionRef.current?.focus({ preventScroll: true });
  });
  const requestFocus = useCallback(() => {
    requested.current = true;
  }, []);
  return { actionRef, requestFocus };
}
