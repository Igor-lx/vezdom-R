import type { StyleProps } from "@/shared/styles";
import type { ButtonVariant } from "@/shared/ui";

export type ButtonStatesProps = { onExample: () => void } & StyleProps<
  "root" | "matrix" | "group" | ButtonVariant
>;

export type ButtonExamplesProps = {
  blocked: boolean;
  onToggleFields: () => void;
  dialogOpen: boolean;
  onDialogChange: (open: boolean) => void;
} & StyleProps<"stack" | "row">;
export type FieldExamplesProps = { blocked: boolean } & StyleProps<"stack">;
export type NavigationExamplesProps = StyleProps<"stack" | "menu" | "row">;
export type UiPageProps = StyleProps<"grid">;
