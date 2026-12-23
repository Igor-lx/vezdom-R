export const languages = { ru: "Русский", en: "English", me: "Crnogorski" } as const;
export type Language = keyof typeof languages;
export const isLanguage = (input: unknown): input is Language =>
  input === "ru" || input === "en" || input === "me";

const officePath = /^\/_office(?:\/|$)/;
export function languageFromUrl({
  pathname,
  search,
}: Pick<Location, "pathname" | "search">): Language {
  const code = officePath.test(pathname)
    ? new URLSearchParams(search).get("lang")
    : pathname.split("/")[1];
  return isLanguage(code) ? code : "ru";
}

export const pages = {
  forCustomers: "",
  forProviders: "partners",
  privacy: "privacy",
  signin: "sign-in",
  customer: "requests",
  manager: "manager",
  provider: "provider",
  profile: "provider/profile",
  rentals: "car-rental",
  company: "car-rental/company",
  fleet: "car-rental/providers/:company",
  service: "services/:slug",
} as const;
export const officePages = {
  office: "/_office",
  officeLogin: "/_office/sign-in",
  customers: "/_office/customers",
  officeRentals: "/_office/rentals",
} as const;
export type PageId = keyof typeof pages | keyof typeof officePages;
export function href(id: PageId, lang: Language, parameter?: string) {
  if (Object.hasOwn(officePages, id))
    return officePages[id as keyof typeof officePages] + "?lang=" + lang;
  const path = pages[id as keyof typeof pages];
  if (path.includes(":") && !parameter) throw Error("Missing route parameter for " + id);
  return (
    "/" + lang + (path ? "/" + path.replace(/:\w+/, () => encodeURIComponent(parameter ?? "")) : "")
  );
}
export function localize(url: Pick<Location, "pathname" | "search" | "hash">, lang: Language) {
  const query = new URLSearchParams(url.search);
  if (officePath.test(url.pathname)) query.set("lang", lang);
  const pathname = url.pathname.replace(/^\/(ru|en|me)(?=\/|$)/, "/" + lang);
  return pathname + (query.size ? "?" + query.toString() : "") + url.hash;
}
