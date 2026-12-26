import clsx from "clsx";
import base from "./Button.module.scss";
import disabled from "./states/disabled.module.scss";
import press from "./states/press.module.scss";
import danger from "./variants/danger.module.scss";
import outline from "./variants/outline.module.scss";
import text from "./variants/text.module.scss";
import type { ButtonPresets } from "./types";

const shape = {
  appearance: clsx(base.root, disabled.root),
  small: base.small,
  press: press.root,
};
export const buttonStyles = {
  primary: { ...shape, root: base.primary },
  danger: { ...shape, root: danger.root },
  outline: { ...shape, root: outline.root },
  text: { ...shape, root: text.root },
} satisfies ButtonPresets;
