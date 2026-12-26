import { useQuery } from "@tanstack/react-query";
import { sessionOptions } from "@/entities/session";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import type { SessionPreviewProps } from "./types";
import { Preview } from "./Preview";

export function SessionPreview({ classNames }: SessionPreviewProps) {
  const session = useQuery(sessionOptions(useSiteLocale()));
  return <Preview query={session} classNames={classNames} />;
}
