import type { StyleProps } from "@/shared/styles";
import type { LanguageProps } from "@/shared/config/routes";
import type { sources } from "./sources";
export type Source = (typeof sources)[number];
export type RequestFields = { message: string };
export type PreviewStyles = StyleProps<"preview" | "status" | "error">;
export type ListProps = { source: Exclude<Source, "session"> } & PreviewStyles;
export type SessionPreviewProps = LanguageProps & PreviewStyles;

export type AddRequestProps = LanguageProps & { disabled: boolean } & StyleProps<"form">;
export type DataPreviewProps = LanguageProps & PreviewStyles & StyleProps<"data">;
export type MocksPageProps = StyleProps<"row">;
export type ScenariosProps = StyleProps<"delay" | "row">;
