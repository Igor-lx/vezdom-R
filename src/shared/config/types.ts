import type { pages, officePages } from "./routes";
import type { Language } from "../i18n/types";
export type { Language };
export type LanguageProps = { lang: Language };
export type SitePage = keyof typeof pages;
export type OfficePage = keyof typeof officePages;
export type PageId = SitePage | OfficePage;
export type RouteLocation = Pick<Location, "pathname" | "search">;
export type LocalizableLocation = RouteLocation & Pick<Location, "hash">;
