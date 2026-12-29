import type { ButtonProps } from "../Button";
import type { ReactNode } from "react";
import type { StyleProps } from "@/shared/styles";

export type BackdropGesture = {
  pointerId: number;
  releasedOutside: boolean;
} | null;

export type DialogProps = {
  title: ReactNode;
  closeLabel: string;
  closeClassNames?: ButtonProps["classNames"];
  children?: ReactNode;
  open: boolean;
  onClose: () => void;
} & StyleProps<"root" | "content" | "header" | "title" | "close" | "icon">;
