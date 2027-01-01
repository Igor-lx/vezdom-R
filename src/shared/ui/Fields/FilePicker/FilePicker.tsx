import { useId } from "react";
import clsx from "clsx";
import { useStyleMap } from "@/shared/styles";
import type { FilePickerProps } from "./types";
import styles from "./FilePicker.module.scss";

// Keep the native picker and keyboard focus. The caller owns the selected file.
export function FilePicker({
  id,
  onPick,
  className,
  classNames,
  children,
  ...input
}: FilePickerProps) {
  const uid = useId();
  const s = useStyleMap(styles, classNames);
  return (
    <label className={s.root} htmlFor={id ?? uid}>
      <input
        {...input}
        id={id ?? uid}
        className={clsx(s.input, className)}
        type="file"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          // Selecting the same file after removing it must fire change again.
          event.currentTarget.value = "";
          if (file) onPick(file);
        }}
      />
      {children}
    </label>
  );
}
