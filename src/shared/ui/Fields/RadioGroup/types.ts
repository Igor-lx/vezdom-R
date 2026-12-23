import type { ChoiceValue, GroupProps } from "../Options/types";

/** Controlled group. Preserve the original value type and emit only user changes. */
export type RadioGroupProps<T extends ChoiceValue> = GroupProps<T> & {
  value: T;
  onChange: (next: T) => void;
};
