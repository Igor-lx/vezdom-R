import type { StyleProps } from "@/shared/styles";
import type { LanguageProps } from "@/shared/config/routes";
import type { ReactNode } from "react";

export type FooterProps = LanguageProps & { children?: ReactNode } & StyleProps<"footer">;
