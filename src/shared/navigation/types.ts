import type { services } from "../config/services";
import type { UIMatch } from "react-router-dom";
import type { PageId } from "../config/types";
import type { TermKey } from "../i18n/types";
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

type PageAnchor = { to: `#${string}`; label: TermKey; disabled?: boolean };
export type AnchorsByPage = Partial<Record<PageId, readonly PageAnchor[]>>;

export type PageAccess = "public" | "account" | "provider" | "company" | "manager";
export type PageRule = {
  kind: "showcase" | "service" | "general" | "catalog" | "account" | "auth" | "other";
  access: PageAccess;
};
export type PageRules = Record<PageId, PageRule>;
export type PageMatch = Pick<UIMatch, "id" | "handle" | "params">;
export type VisiblePage = PageContext &
  ({ status: "ready" | "loading" | "missing" } | { status: "error"; retry: () => void });
export type PageContext = PageRule & {
  id: PageId | null;
  section: Section | null;
  home: StaticSitePage;
  service?: (typeof services)[number];
};
