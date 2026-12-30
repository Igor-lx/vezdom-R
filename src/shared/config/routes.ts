import { siteRoot } from "./locale.ts";
import type { SiteLocale, PageId } from "./types";

export type { Language, PageId, LanguageProps } from "./types";

export const LOCALE_PATH = ":country/:lang";

export const devPaths = { root: "dev", ui: "ui", mocks: "mocks", example: "example" } as const;

export const showcaseSections = {
  how: "how",
  services: "services",
  about: "about",
  request: "request",
  join: "join",
  questions: "questions",
} as const;

export const pages = {
  forCustomers: "",
  forProviders: "partners",
  privacy: "privacy",
  termsOfUse: "terms",
  safety: "safety",
  support: "support",
  aboutCompany: "about",
  signin: "sign-in",
  account: "account",
  accountRequest: "account/request",
  manager: "manager",
  provider: "provider",
  profile: "provider/profile",
  providerAboutCompany: "provider/about",
  providerTermsOfUse: "provider/terms",
  providerPrivacy: "provider/privacy",
  providerSafety: "provider/safety",
  providerSupport: "provider/support",
  rentals: "car-rental",
  company: "car-rental/company",
  fleet: "car-rental/providers/:company",
  service: "services/:slug",
  office: "_office",
  officeLogin: "_office/sign-in",
  customers: "_office/customers",
  officeRentals: "_office/rentals",
} as const;

export function href(id: PageId, locale: SiteLocale, parameter?: string) {
  const path = pages[id];
  if (path.includes(":") && !parameter) throw Error("Missing route parameter for " + id);
  return (
    siteRoot(locale) +
    (path ? "/" + path.replace(/:\w+/, () => encodeURIComponent(parameter ?? "")) : "")
  );
}
