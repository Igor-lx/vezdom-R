import type { UseQueryResult } from "@tanstack/react-query";
import type { StyleProps } from "@/shared/styles";
import type { sources } from "./sources";
export type Source = (typeof sources)[number];
export type RequestFields = { message: string; city: string };
export type PreviewStyles = StyleProps<"preview" | "status" | "error">;
export type ListProps = { source: Exclude<Source, "session"> } & PreviewStyles;
export type PreviewProps = { query: UseQueryResult<unknown> } & PreviewStyles;
export type SessionPreviewProps = PreviewStyles;

export type AddRequestProps = { revision: number; disabled: boolean } & StyleProps<"form">;
export type DataPreviewProps = PreviewStyles & StyleProps<"data">;
export type MocksPageProps = StyleProps<"row" | "summary">;
export type ScenariosProps = StyleProps<"delay" | "actions" | "content" | "control">;
