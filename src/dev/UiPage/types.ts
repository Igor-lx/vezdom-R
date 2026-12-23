import type { StyleProps } from "@/shared/styles";

export type ButtonExamplesProps = { blocked: boolean; onToggleFields: () => void } & StyleProps<
  "stack" | "row"
>;
export type FieldExamplesProps = { blocked: boolean } & StyleProps<"stack">;
export type NavigationExamplesProps = StyleProps<"stack" | "menu" | "row">;
export type UiPageProps = StyleProps<"grid">;
