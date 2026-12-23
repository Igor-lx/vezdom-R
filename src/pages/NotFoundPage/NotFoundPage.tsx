import type { FallbackPageProps } from "../types";
import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { href, isLanguage } from "@/shared/config/routes";
import { Link } from "@/shared/ui";

export function NotFoundPage({ classNames }: FallbackPageProps) {
  const { t, i18n } = useTranslation();
  const lang = isLanguage(i18n.language) ? i18n.language : "ru";
  return (
    <>
      <PageTitle classNames={classNames}>{`404 · ${t("missing")}`}</PageTitle>
      <Link className={classNames?.backHome} to={href("forCustomers", lang)}>
        {t("backHome")}
      </Link>
    </>
  );
}
