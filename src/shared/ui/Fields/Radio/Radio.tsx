import { Choice } from "../Choice/Choice";
import type { ChoiceProps } from "../Choice/types";

export function Radio(props: ChoiceProps) {
  return <Choice {...props} type="radio" />;
}
