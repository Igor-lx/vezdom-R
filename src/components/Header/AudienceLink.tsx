import { useTranslation } from "react-i18next";
import { href } from "@/shared/config/routes";
import { usePageContext } from "@/shared/navigation/usePageContext";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { Link } from "@/shared/ui";
import { audienceTarget } from "./model/navigation";
import type { AudienceLinkProps } from "./types";
import styles from "./Header.module.scss";

export function AudienceLink({ classNames }: AudienceLinkProps) {
  const { t } = useTranslation();
  const locale = useSiteLocale();
  const target = audienceTarget(usePageContext().home);
  const s = useStyleMap(styles, classNames);
  return (
    <Link to={href(target, locale)} end className={s.audience}>
      {t(target)}
    </Link>
  );
}
