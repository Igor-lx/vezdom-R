import type { OpenChangeHandler } from "./types";
import { useEffect, useRef, useState, type HTMLAttributes } from "react";
import { focusWithoutScroll } from "@/shared/focus";

export function useDropdown(disabled: boolean, onOpenChange?: OpenChangeHandler) {
  const [open, setOpen] = useState(false);
  const lastOpen = useRef(open);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  // Re-enabling the control must not reopen an old menu.
  if (disabled && open) setOpen(false);

  // Notify only committed transitions, including dismissal by blur, Escape or disabling.
  useEffect(() => {
    if (open === lastOpen.current) return;
    lastOpen.current = open;
    onOpenChange?.(open);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  function close() {
    if (root.current?.contains(document.activeElement)) focusWithoutScroll(trigger.current);
    setOpen(false);
  }

  const events: HTMLAttributes<HTMLDivElement> = {
    onBlur(event) {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    },
    onKeyDown(event) {
      if (open && event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    },
  };
  return {
    root,
    trigger,
    events,
    open,
    toggle: () => setOpen((previous) => !previous),
    close,
  };
}
