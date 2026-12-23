import type { ChoiceValue, GroupProps } from "../Options/types";

/** Controlled group. Preserve the order of selections and never mutate value. */
export type CheckboxGroupProps<T extends ChoiceValue> = GroupProps<T> & {
  value: readonly T[];
  onChange: (next: T[]) => void;
};
