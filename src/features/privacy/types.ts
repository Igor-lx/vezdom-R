import type { StyleProps } from "@/shared/styles";

export type CookieSettingsProps = StyleProps<"trigger" | "actions" | "error">;
export type CookieDraft = { analytics: boolean; failed: boolean } | null;
