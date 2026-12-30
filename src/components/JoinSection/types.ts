import type { StyleProps } from "@/shared/styles";

export type JoinSectionProps = StyleProps<
  "root" | "intro" | "title" | "description" | "action" | "access" | "accessLink"
> & {
  id?: string;
};
