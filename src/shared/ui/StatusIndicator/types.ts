import type { ReactNode } from "react";
import type { StyleProps } from "@/shared/styles";

export type StatusTone = "success" | "warning" | "error";
export type StatusIndicatorProps = StyleProps<"root" | "light" | StatusTone> & {
  tone: StatusTone;
  children: ReactNode;
};
