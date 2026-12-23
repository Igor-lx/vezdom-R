import base from "./Button.module.scss";
import disabled from "./states/disabled.module.scss";
import danger from "./variants/danger.module.scss";
import outline from "./variants/outline.module.scss";
import text from "./variants/text.module.scss";
import { mergeStyleMaps } from "@/shared/styles";

export const buttonStyles = { danger, outline, text };
export const defaults = mergeStyleMaps(base, disabled, {
  danger: danger.root,
  outline: outline.root,
  text: text.root,
});
