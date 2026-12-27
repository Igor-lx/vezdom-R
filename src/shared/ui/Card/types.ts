import type { ComponentPropsWithRef, ReactNode } from "react";
import type { StyleProps } from "@/shared/styles";
import type { LinkProps } from "../Link";

export type CardProps = ComponentPropsWithRef<"div"> & StyleProps<"root">;

export type LinkCardProps = Omit<LinkProps, "children" | "classNames"> &
  StyleProps<"root" | "surface" | "label" | "description" | "arrow"> & {
    label: string;
    description: string;
  };

export type GroupedItem = { id: string; section: string };
export type CardGroupsProps<T extends GroupedItem> = StyleProps<
  "root" | "group" | "heading" | "divider" | "list" | "item"
> & {
  items: readonly T[];
  renderHeading: (section: T["section"]) => ReactNode;
  renderCard: (item: T) => ReactNode;
  headingAs?: "h2" | "h3" | "h4";
};
