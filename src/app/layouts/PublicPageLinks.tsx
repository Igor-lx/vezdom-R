import { usePageContext } from "@/shared/navigation/usePageContext";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { searchLinks } from "@/shared/navigation/searchLinks";

export function PublicPageLinks() {
  const page = usePageContext();
  const locale = useSiteLocale();
  const links = searchLinks(page, locale);
  if (!links) return null;
  return (
    <>
      <link rel="canonical" href={links.canonical} />
      {links.alternates.map(({ href, hrefLang }) => (
        <link key={hrefLang} rel="alternate" hrefLang={hrefLang} href={href} />
      ))}
    </>
  );
}
