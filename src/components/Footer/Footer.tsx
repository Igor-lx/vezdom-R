import { useMemo, useState } from "react";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { BrandLink } from "@/components/BrandLink/BrandLink";
import { usePageAccess } from "@/entities/session";
import { CookieSettings } from "@/features/privacy/CookieSettings";
import { countries } from "@/shared/config/countries";
import { href } from "@/shared/config/routes";
import { brand } from "@/shared/i18n/glossary";
import { pageRules } from "@/shared/navigation/pageContext";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { Link } from "@/shared/ui";
import { ContactList } from "./ContactList";
import { FooterLanguages } from "./FooterLanguages";
import type { FooterProps, RequestsLinkProps } from "./types";
import styles from "./Footer.module.scss";

function RequestsLink({ classNames }: RequestsLinkProps) {
  const state = usePageAccess(pageRules.customer.access);
  const locale = useSiteLocale();
  const { t } = useTranslation();
  const s = useStyleMap(styles, classNames);
  const label = t("customer");
  if (state.status !== "ready" || !state.value) {
    // Reserve the translated label's actual height, including wrapping, without a hidden link.
    return (
      <span className={s.item} aria-hidden="true">
        {label}
      </span>
    );
  }
  return (
    <Link className={s.item} to={href("customer", locale)} end>
      {label}
    </Link>
  );
}

const destinations = ["forCustomers", "forProviders", "rentals"] as const;

export function Footer({ lang, children, classNames, onSocialClick, homeLinkRef }: FooterProps) {
  const s = useStyleMap(styles, classNames);
  const cookieClasses = useMemo(() => ({ trigger: s.item }), [s.item]);
  const brandClasses = useRootClass(s.brand);
  const locale = useSiteLocale();
  const { t } = useTranslation();
  const [openedAt] = useState(Date.now);
  const timeZone = countries[locale.country].timeZone;
  const year = useMemo(
    () => new Intl.DateTimeFormat("en", { year: "numeric", timeZone }).format(openedAt),
    [timeZone, openedAt],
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
            <RequestsLink classNames={classNames} />
          </nav>
          <div className={clsx(s.column, s.information)}>
            <h2 className={s.title}>{t("footerInformation")}</h2>
            <Link to={href("privacy", locale)} className={s.item} end>
              {t("privacy")}
            </Link>
            <CookieSettings classNames={cookieClasses} />
          </div>
          <FooterLanguages lang={lang} classNames={classNames} />
          <div className={clsx(s.column, s.contactColumn)}>
            <h2 className={s.title}>{t("footerContacts")}</h2>
            <ContactList
              country={locale.country}
              onSocialClick={onSocialClick}
              classNames={classNames}
            />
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
