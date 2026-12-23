import type { StyleProps } from "@/shared/styles";
import type { LanguageProps } from "@/shared/config/routes";

export type SessionControlProps = LanguageProps & StyleProps<"root" | "name" | "logout" | "link">;
