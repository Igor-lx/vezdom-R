import clsx from "clsx";
import { LoaderCircle } from "lucide-react";
import { mergeStyleMaps } from "@/shared/styles";
import styles from "./Button.module.scss";
import type { ButtonProps } from "./types";

export function Button({
  type = "button",
  variant = "primary",
  size = "normal",
  loading = false,
  disabled,
  icon,
  classNames,
  className,
  children,
  ...rest
}: ButtonProps) {
  const classes = mergeStyleMaps(styles, classNames);
  return (
    <button
      {...rest}
      type={type}
      className={clsx(classes.root, styles[variant], size === "small" && styles.small, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {(loading || icon) && (
        <span className={classes.icon} aria-hidden="true">
          {loading ? <LoaderCircle className={styles.spinner} /> : icon}
        </span>
      )}
      {children != null && <span className={classes.label}>{children}</span>}
    </button>
  );
}
