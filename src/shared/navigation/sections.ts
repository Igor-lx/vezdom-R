import type { SectionHandle, SectionHomes, SectionMatch } from "./types";

export const defaultSection = "customers";

export const sectionHomes = {
  customers: "forCustomers",
  providers: "forProviders",
} as const satisfies SectionHomes;

// Route registration and links use the same section-specific destinations.
export const sectionPages = {
  customers: {
    aboutCompany: "aboutCompany",
    termsOfUse: "termsOfUse",
    privacy: "privacy",
    safety: "safety",
    support: "support",
  },
  providers: {
    aboutCompany: "providerAboutCompany",
    termsOfUse: "providerTermsOfUse",
    privacy: "providerPrivacy",
    safety: "providerSafety",
    support: "providerSupport",
  },
} as const;

function hasSection(handle: unknown): handle is SectionHandle {
  return (
    typeof handle === "object" &&
    handle !== null &&
    "section" in handle &&
    typeof handle.section === "string" &&
    Object.hasOwn(sectionHomes, handle.section)
  );
}

// The closest explicit section owns its subtree, including development examples.
export function currentSection(matches: readonly SectionMatch[]) {
  for (let index = matches.length - 1; index >= 0; index--) {
    const handle = matches[index]?.handle;
    if (hasSection(handle)) return handle.section;
  }
  return null;
}
