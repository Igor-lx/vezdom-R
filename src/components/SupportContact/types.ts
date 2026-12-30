import type { StyleProps } from "@/shared/styles";

export type SupportContactProps = StyleProps<"support" | "supportLabel"> & {
  variant?: "primary" | "text";
};
