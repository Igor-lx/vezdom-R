import type { AudienceSwitchProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { useTranslation } from "react-i18next";
import { useMatch, useNavigate } from "react-router-dom";
import { href } from "@/shared/config/routes";
import { Button } from "@/shared/ui";
import styles from "./Header.module.scss";

export function AudienceSwitch({ lang, classNames }: AudienceSwitchProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const providers = useMatch(href("forProviders", lang));
  const customers = useMatch(href("forCustomers", lang));
  if (!providers && !customers) return null;
  const target = providers ? "forCustomers" : "forProviders";
  return (
    <Button
      variant="primary"
      className={s.audience}
      onClick={() => void navigate(href(target, lang))}
    >
      {t(target)}
    </Button>
  );
}
