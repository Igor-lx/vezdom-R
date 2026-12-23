import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "../Button";
import s from "./Dropdown.module.scss";

// Disclosure for links and actions. Form choices use Select.
export function Dropdown({
  label,
  children,
  disabled = false,
  icon,
}: {
  label: ReactNode;
  children: ReactNode;
  disabled?: boolean;
  icon?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (e.target instanceof Node && !root.current?.contains(e.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  if (disabled && open) setOpen(false);
  return (
    <div
      ref={root}
      className={s.dropdown}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          e.stopPropagation();
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <Button
        ref={trigger}
        variant="outline"
        size="small"
        icon={icon}
        disabled={disabled}
        aria-controls={id}
        aria-expanded={open && !disabled}
        onClick={() => setOpen(!open)}
        classNames={{ label: s.trigger }}
      >
        {label}
        <ChevronDown aria-hidden="true" />
      </Button>
      <div
        className={s.options}
        id={id}
        hidden={!open || disabled}
        onClick={(e) => {
          if (e.target instanceof Element && e.target.closest("button,a")) setOpen(false);
        }}
      >
        {children}
      </div>
    </div>
  );
}
