import type { StyleProps } from "@/shared/styles";

export type SuspendedActionProps = { className?: string };

export type JoinSectionProps = StyleProps<
  "root" | "intro" | "title" | "description" | "action" | "access" | "accessLink" | "failure"
> & {
  id?: string;
};
