import { useRef, type HTMLAttributes, type PointerEvent } from "react";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import type { BackdropGesture, DialogProps } from "./types";

function isBackdrop(event: PointerEvent<HTMLDialogElement>) {
  if (event.target !== event.currentTarget) return false;
  // Implicit touch capture can keep the dialog as target even after moving inside.
  const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
  const { clientX, clientY } = event;
  return clientX < left || clientX >= right || clientY < top || clientY >= bottom;
}

export function useDialogBackdrop(open: boolean, onClose: DialogProps["onClose"]) {
  const gesture = useRef<BackdropGesture>(null);
  useIsomorphicLayoutEffect(() => {
    gesture.current = null;
  }, [open]);

  const events: HTMLAttributes<HTMLDialogElement> = {
    onPointerDownCapture(event) {
      gesture.current =
        event.isPrimary && event.button === 0 && isBackdrop(event)
          ? { pointerId: event.pointerId, releasedOutside: false }
          : null;
    },
    onPointerUpCapture(event) {
      const start = gesture.current;
      if (
        !start ||
        start.pointerId !== event.pointerId ||
        event.button !== 0 ||
        !isBackdrop(event)
      ) {
        gesture.current = null;
        return;
      }
      start.releasedOutside = true;
    },
    onPointerCancelCapture() {
      gesture.current = null;
    },
    onClick(event) {
      // A drag from a child to the backdrop also produces a click on the dialog.
      const completed = gesture.current;
      gesture.current = null;
      if (!completed?.releasedOutside || event.target !== event.currentTarget || event.button !== 0)
        return;
      const click = event.nativeEvent;
      if ("pointerId" in click && click.pointerId !== completed.pointerId) return;
      onClose();
    },
  };
  return events;
}
