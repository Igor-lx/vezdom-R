import type { ComponentPropsWithRef, ReactNode } from "react";
import type { StyleProps } from "@/shared/styles";
import type { LinkProps } from "../Link";

export type NavLinkItem = Omit<LinkProps, "children" | "ref"> & {
  label: ReactNode;
  itemKey?: string;
};
export type NavLinksProps = Omit<ComponentPropsWithRef<"ul">, "children"> & {
  items: readonly NavLinkItem[];
  separator?: ReactNode;
} & StyleProps<"root" | "item" | "link" | "separator">;
