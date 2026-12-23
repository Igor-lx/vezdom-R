import { useMatches } from "react-router-dom";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { searchLinks } from "@/shared/navigation/searchLinks";

export function PublicPageLinks() {
  const match = useMatches().at(-1);
  const locale = useSiteLocale();
  const links = match && searchLinks(match.id, locale, match.params.slug);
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
