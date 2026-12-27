import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { services } from "@/shared/config/services";
import { initI18n } from "@/shared/i18n";
import { glossary, languageCodes } from "@/shared/i18n/glossary";
import { SiteLocaleContext } from "@/shared/navigation/useSiteLocale";
import { ServiceCatalog } from "../ServiceCatalog";
import { catalogRows, sections } from "../catalog";

afterEach(cleanup);

it("places every catalog section exactly once in the configured rows", () => {
  expect(catalogRows.flat().sort()).toEqual(Object.keys(sections).sort());
});

it.each(languageCodes)("links every service and car rental once in %s", async (lang) => {
  await initI18n(lang);
  const locale = { country: "serbia", lang } as const;
  const view = render(
    <SiteLocaleContext value={locale}>
      <ServiceCatalog />
    </SiteLocaleContext>,
  );
  expect(screen.getAllByRole("list")).toHaveLength(Object.keys(sections).length);
  expect(screen.getAllByRole("link")).toHaveLength(services.length + 1);
  for (const { slug } of services) {
    const link = screen.getByRole("link", {
      name: glossary.serviceNames[slug][lang],
      description: glossary.terms[`catalog.${slug}`][lang],
    });
    expect(link.getAttribute("href")).toBe(`/serbia/${lang}/services/${slug}`);
  }
  const rental = screen.getByRole("link", { name: glossary.terms.rental[lang] });
  expect(rental.getAttribute("href")).toBe(`/serbia/${lang}/car-rental`);
  expect(view.container.textContent).not.toContain("catalog.");
  view.rerender(<ServiceCatalog items={[]} />);
  expect(view.container.childElementCount).toBe(0);
});
