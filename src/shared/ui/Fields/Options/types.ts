import type { ReactNode } from "react";
import type { StyleProps } from "@/shared/styles";
export type ChoiceValue = string | number;
export type ChoiceOption<T extends ChoiceValue> = {
  value: T;
  label: ReactNode;
  disabled?: boolean;
};
export type GroupProps<T extends ChoiceValue> = {
  name: string;
  legend: ReactNode;
  disabled?: boolean;
  options: readonly ChoiceOption<T>[];
} & StyleProps<"root" | "legend" | "option" | "control" | "label">;
export type OptionsProps<T extends ChoiceValue> = GroupProps<T> & {
  type: "checkbox" | "radio";
  selected: (key: T) => boolean;
  onSelect: (key: T) => void;
};
