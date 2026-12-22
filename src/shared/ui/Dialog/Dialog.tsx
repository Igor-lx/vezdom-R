import { useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { useIsomorphicLayoutEffect } from "@/shared/hooks";
import { Button } from "../Button";
import s from "./Dialog.module.scss";

export function Dialog({
  title,
  closeLabel,
  children,
  open,
  onClose,
}: {
  title: string;
  closeLabel: string;
  children: ReactNode;
  open: boolean;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useIsomorphicLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      className={s.dialog}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={s.content}>
        <div className={s.row}>
          <h2 id={id}>{title}</h2>
          <Button
            variant="text"
            size="small"
            aria-label={closeLabel}
            icon={<X />}
            onClick={onClose}
          />
        </div>
        {children}
      </div>
    </dialog>
  );
}
