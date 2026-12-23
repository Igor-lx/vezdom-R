import { useSession } from "@/features/session/useSession";
import type { SessionPreviewProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import styles from "./MocksPage.module.scss";

export function SessionPreview({ classNames }: SessionPreviewProps) {
  const s = useStyleMap(styles, classNames);
  const session = useSession();
  return <pre className={s.preview}>{JSON.stringify(session.data, null, 2)}</pre>;
}
