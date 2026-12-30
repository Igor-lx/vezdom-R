import { useId } from "react";
import { useTranslation } from "react-i18next";
import { useSessionSelection } from "@/entities/session";
import { AccessPrompt } from "@/features/session/AccessPrompt";
import { BecomeProviderButton } from "@/features/session/BecomeProviderButton";
import { selectProviderOffer } from "@/features/session/model";
import { href } from "@/shared/config/routes";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { Link, buttonStyles } from "@/shared/ui";
import type { JoinSectionProps } from "./types";
import styles from "./JoinSection.module.scss";

export function JoinSection({ id, classNames }: JoinSectionProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const titleId = useId();
  const locale = useSiteLocale();
  const role = useSessionSelection(selectProviderOffer);
  if (role.status === "error" || (role.status === "ready" && !role.value)) return null;
  const isProvider = role.status === "ready" && role.value === "profile";
  const label = t(isProvider ? "join.profile.title" : "provider.become");
  const description = t(isProvider ? "join.profile.description" : "join.intro");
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
        <p className={s.description}>{description}</p>
        {role.status === "ready" && !isProvider && (
          <AccessPrompt intent="provider" classNames={s} />
        )}
      </div>
      {isProvider ? (
        <Link className={s.action} classNames={buttonStyles.primary} to={href("profile", locale)}>
          {t("provider.profile.edit")}
        </Link>
      ) : (
        <BecomeProviderButton className={s.action} />
      )}
    </section>
  );
}
