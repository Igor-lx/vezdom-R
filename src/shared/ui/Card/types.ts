import type { ComponentPropsWithRef, ReactNode } from "react";
import type { StyleProps } from "@/shared/styles";
import type { LinkProps } from "../Link";

export type CardProps = ComponentPropsWithRef<"div"> & StyleProps<"root">;

export type LinkCardProps = Omit<LinkProps, "children" | "classNames"> &
  StyleProps<"root" | "surface" | "label" | "description" | "arrow" | "icon"> & {
    icon?: ReactNode;
    label: string;
    description: string;
  };

export type GroupedItem = { id: string; section: string };
export type SectionRows<T extends GroupedItem> = readonly (readonly T["section"][])[];
export type CardGroup<T extends GroupedItem> = { section: T["section"]; cards: T[] };
export type CardGroupsProps<T extends GroupedItem> = StyleProps<
  "root" | "rows" | "row" | "group" | "heading" | "divider" | "list" | "item"
> & {
  items: readonly T[];
  rows?: SectionRows<T>;
  renderHeading: (section: T["section"]) => ReactNode;
  renderCard: (item: T) => ReactNode;
  headingAs?: "h2" | "h3" | "h4";
};
