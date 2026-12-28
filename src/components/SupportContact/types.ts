import type { StyleProps } from "@/shared/styles";
import type { DialogProps } from "@/shared/ui";

export type SupportContactProps = StyleProps<"support" | "supportLabel"> & {
  variant?: "primary" | "text";
};
export type SupportButtonProps = SupportContactProps & { onClick: () => void };
export type SupportDialogProps = Pick<DialogProps, "onClose" | "classNames">;
