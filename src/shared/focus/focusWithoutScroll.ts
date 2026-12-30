import type { FocusTarget } from "./types";

export function focusWithoutScroll(target: FocusTarget) {
  target?.focus({ preventScroll: true });
}
