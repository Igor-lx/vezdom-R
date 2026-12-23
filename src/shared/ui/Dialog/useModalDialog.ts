import { useRef } from "react";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";

export function useModalDialog(open: boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  useIsomorphicLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);
  return ref;
}
