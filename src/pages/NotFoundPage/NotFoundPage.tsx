import type { FallbackPageProps } from "../types";
import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { useSectionHome } from "@/shared/navigation/useSectionHome";
import { Link } from "@/shared/ui";

export function NotFoundPage({ classNames }: FallbackPageProps) {
  const { t } = useTranslation();
  const home = useSectionHome();
  return (
    <>
      <PageTitle classNames={classNames}>{`404 · ${t("missing")}`}</PageTitle>
      <Link className={classNames?.backHome} to={home}>
        {t("backHome")}
      </Link>
    </>
  );
}
