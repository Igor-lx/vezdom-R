import { useId } from "react";
import { useTranslation } from "react-i18next";
import { hasProviderRole, useSessionSelection } from "@/entities/session";
import { href } from "@/shared/config/routes";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { Button, Link, buttonStyles } from "@/shared/ui";
import type { JoinSectionProps } from "./types";
import styles from "./JoinSection.module.scss";

export function JoinSection({ id, classNames }: JoinSectionProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const titleId = useId();
  const locale = useSiteLocale();
  const role = useSessionSelection(hasProviderRole);
  if (role.status === "error") return null;
  const isProvider = role.status === "ready" && role.value;
  const label = t(isProvider ? "provider.profile" : "provider.become");
  return (
    <section
      id={id}
      className={s.root}
      aria-labelledby={titleId}
      aria-busy={role.status === "loading"}
    >
      <div className={s.intro}>
        <h2 id={titleId} className={s.title}>
          {label}
        </h2>
        <p className={s.description}>{t(isProvider ? "join.profile" : "join.intro")}</p>
      </div>
      {isProvider ? (
        <Link className={s.action} classNames={buttonStyles.primary} to={href("profile", locale)}>
          {t("provider.profile.edit")}
        </Link>
      ) : (
        <Button className={s.action} disabled>
          {label}
        </Button>
      )}
    </section>
  );
}
