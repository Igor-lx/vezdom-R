import { Choice } from "../Choice/Choice";
import type { ChoiceProps } from "../Choice/types";

export function Checkbox(props: ChoiceProps) {
  return <Choice {...props} type="checkbox" />;
}
