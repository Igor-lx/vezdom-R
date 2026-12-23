import type { ComponentPropsWithRef } from "react";
import type { StyleProps } from "@/shared/styles";

export type LinkProps = Omit<ComponentPropsWithRef<"a">, "href"> & {
  to: string;
  end?: boolean;
  activeClassName?: string;
  disabled?: boolean;
} & StyleProps<"root" | "active" | "disabled">;
