import type { UIMatch } from "react-router-dom";
import type { PageId } from "../config/types";
import type { pages } from "../config/routes";
import type { sectionHomes } from "./sections";

// A section home must be reachable without route parameters.
type StaticSitePage = {
  [K in PageId]: (typeof pages)[K] extends `${string}:${string}` ? never : K;
}[PageId];
export type SectionHomes = Record<string, StaticSitePage>;
export type Section = keyof typeof sectionHomes;
export type SectionHandle = { section: Section };
export type SectionMatch = Pick<UIMatch, "handle">;
