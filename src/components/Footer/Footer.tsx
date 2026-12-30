import { useMemo, useState } from "react";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { BrandLink } from "@/components/BrandLink/BrandLink";
import { useSessionSelection } from "@/entities/session";
import { selectPersonalCabinets } from "@/features/session/model";
import { CookieSettings } from "@/features/privacy/CookieSettings";
import { office } from "@/shared/config/office";
import { href } from "@/shared/config/routes";
import { brand } from "@/shared/i18n/glossary";
import { useSectionPages } from "@/shared/navigation/useSectionPages";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { Link } from "@/shared/ui";
import { ContactList } from "@/components/ContactList/ContactList";
import { FooterLanguages } from "./FooterLanguages";
import type { FooterProps, FooterLinksProps } from "./types";
import styles from "./Footer.module.scss";

function CabinetLinks({ classNames }: FooterLinksProps) {
  const state = useSessionSelection(selectPersonalCabinets);
  const locale = useSiteLocale();
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  if (state.status !== "ready" || !state.value) return null;

  const { customer, provider } = state.value;
  return (
    <>
      <Link className={s.item} to={href("account", locale)} end>
        {t(customer)}
      </Link>
      {provider && (
        <Link className={s.item} to={href(provider.page, locale)} end>
          {t(provider.label)}
        </Link>
      )}
    </>
  );
}

const destinations = ["forCustomers", "forProviders", "rentals"] as const;
const information = ["aboutCompany", "termsOfUse", "privacy", "safety"] as const;

function InformationLinks({ classNames }: FooterLinksProps) {
  const pages = useSectionPages();
  const locale = useSiteLocale();
  const { t } = useTranslation();
  const s = useStyleMap(styles, classNames);
  return information.map((id) => (
    <Link key={id} to={href(pages[id], locale)} className={s.item} end>
      {t(id)}
    </Link>
  ));
}

export function Footer({ lang, children, classNames, onSocialClick, homeLinkRef }: FooterProps) {
  const s = useStyleMap(styles, classNames);
  const cookieClasses = useMemo(() => ({ trigger: s.item }), [s.item]);
  const brandClasses = useRootClass(s.brand);
  const locale = useSiteLocale();
  const { t } = useTranslation();
  const [year] = useState(() =>
    new Intl.DateTimeFormat("en", { year: "numeric", timeZone: office.timeZone }).format(),
  );
  return (
    <footer className={s.footer}>
      <div className={s.inner}>
        <div className={s.sections}>
          <nav className={clsx(s.column, s.navigation)} aria-label={t("footerNavigation")}>
            <h2 className={s.title}>{t("footerNavigation")}</h2>
            {destinations.map((id) => (
              <Link key={id} to={href(id, locale)} className={s.item} end>
                {t(id)}
              </Link>
            ))}
            <CabinetLinks classNames={classNames} />
          </nav>
          <nav className={clsx(s.column, s.information)} aria-label={t("footerInformation")}>
            <h2 className={s.title}>{t("footerInformation")}</h2>
            <InformationLinks classNames={classNames} />
            <CookieSettings classNames={cookieClasses} />
          </nav>
          <FooterLanguages lang={lang} classNames={classNames} />
          <div className={clsx(s.column, s.contactColumn)}>
            <h2 className={s.title}>{t("footerContacts")}</h2>
            <ContactList showSocial onSocialClick={onSocialClick} classNames={s} />
          </div>
        </div>
        <div className={s.meta}>
          <div className={s.identity}>
            <BrandLink focusTarget={homeLinkRef} background="dark" classNames={brandClasses} />
            <small className={s.copyright}>
              © {brand}, {year}
            </small>
          </div>
          {children}
        </div>
      </div>
    </footer>
  );
}
