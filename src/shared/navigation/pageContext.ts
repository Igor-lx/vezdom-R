import { findService } from "../config/services.ts";
import { currentSection, defaultSection, sectionHomes } from "./sections.ts";
import type { PageId } from "../config/types";
import type { PageContext, PageRules, PageMatch } from "./types";

// The compiler requires an explicit access decision for every registered product page.
const generalPage = { kind: "general", access: "public" } as const;

export const pageRules = {
  forCustomers: { kind: "showcase", access: "public" },
  forProviders: { kind: "showcase", access: "public" },
  service: { kind: "service", access: "public" },
  privacy: generalPage,
  providerPrivacy: generalPage,
  termsOfUse: generalPage,
  providerTermsOfUse: generalPage,
  safety: generalPage,
  providerSafety: generalPage,
  support: generalPage,
  providerSupport: generalPage,
  aboutCompany: generalPage,
  providerAboutCompany: generalPage,
  manager: generalPage,
  signin: { kind: "auth", access: "public" },
  rentals: { kind: "catalog", access: "public" },
  fleet: { kind: "catalog", access: "public" },
  account: { kind: "account", access: "account" },
  accountRequest: { kind: "account", access: "account" },
  provider: { kind: "account", access: "provider" },
  profile: { kind: "account", access: "profile" },
  company: { kind: "account", access: "company" },
  officeLogin: { kind: "auth", access: "public" },
  office: { kind: "account", access: "manager" },
  customers: { kind: "account", access: "manager" },
  officeRentals: { kind: "account", access: "manager" },
} as const satisfies PageRules;

export function isPageId(id: string): id is PageId {
  return Object.hasOwn(pageRules, id);
}

export function resolvePageContext(matches: readonly PageMatch[]): PageContext {
  const match = matches.at(-1);
  const section = currentSection(matches);
  const home = sectionHomes[section ?? defaultSection];
  const service = match?.id === "service" ? findService(match.params.slug) : undefined;
  if (!match || !isPageId(match.id) || (match.id === "service" && !service)) {
    return { id: null, kind: "other", access: "public", section, home };
  }
  return { id: match.id, section, home, service, ...pageRules[match.id] };
}
