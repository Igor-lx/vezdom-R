import type { StyleProps } from "@/shared/styles";

export type JoinSectionProps = StyleProps<"root" | "intro" | "title" | "description" | "action"> & {
  id?: string;
};
