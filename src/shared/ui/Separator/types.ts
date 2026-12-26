import type { StyleProps } from "@/shared/styles";

export type SeparatorProps = StyleProps<"root" | "dot" | "line"> & {
  variant?: "dot" | "line";
};
