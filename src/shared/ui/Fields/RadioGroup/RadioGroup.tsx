import { Options } from "../Options/Options";
import type { ChoiceValue } from "../Options/types";
import type { RadioGroupProps } from "./types";

export function RadioGroup<T extends ChoiceValue>({
  value,
  onChange,
  ...props
}: RadioGroupProps<T>) {
  return <Options {...props} type="radio" selected={(key) => key === value} onSelect={onChange} />;
}
