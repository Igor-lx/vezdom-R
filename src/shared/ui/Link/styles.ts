import type { ActionPreset } from "../actionStyles/types";
import styles from "./Link.module.scss";

if (!styles.root) throw new Error("Missing Link root style");
export const linkStyles = { appearance: styles.root } satisfies ActionPreset;
