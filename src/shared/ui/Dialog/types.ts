import type { ReactNode } from "react";
import type { StyleProps } from "@/shared/styles";

export type DialogProps = {
  title: ReactNode;
  closeLabel: string;
  children: ReactNode;
  open: boolean;
  onClose: () => void;
} & StyleProps<"root" | "content" | "header" | "title" | "close" | "icon">;
