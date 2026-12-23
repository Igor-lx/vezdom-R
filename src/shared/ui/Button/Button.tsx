import clsx from "clsx";
import { LoaderCircle } from "lucide-react";
import { useStyleMap } from "@/shared/styles";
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
  const classes = useStyleMap(styles, classNames);
  return (
    <button
      {...rest}
      type={type}
      className={clsx(classes.root, classes[variant], size === "small" && classes.small, className)}
      disabled={disabled || loading}
      aria-busy={loading || rest["aria-busy"]}
    >
      {(loading || icon) && (
        <span className={classes.icon} aria-hidden="true">
          {loading ? <LoaderCircle className={classes.spinner} /> : icon}
        </span>
      )}
      {children != null && <span className={classes.label}>{children}</span>}
    </button>
  );
}
