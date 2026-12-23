import { useQuery } from "@tanstack/react-query";
import { sessionOptions } from "@/entities/session";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import type { SessionPreviewProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import styles from "./MocksPage.module.scss";

export function SessionPreview({ classNames }: SessionPreviewProps) {
  const s = useStyleMap(styles, classNames);
  const session = useQuery(sessionOptions(useSiteLocale()));
  return <pre className={s.preview}>{JSON.stringify(session.data, null, 2)}</pre>;
}
