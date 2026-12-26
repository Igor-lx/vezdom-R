import type { ActionPart } from "../actionStyles/types";
import type { ComponentPropsWithRef } from "react";
import type { StyleProps } from "@/shared/styles";

export type LinkProps = Omit<ComponentPropsWithRef<"a">, "href"> & {
  to: string;
  end?: boolean;
  preventScrollReset?: boolean;
  activeClassName?: string;
  disabled?: boolean;
} & StyleProps<ActionPart | "active">;
export type AnchorProps = LinkProps & { active?: boolean };
