import { useContext, useId } from "react";
import { Trans, useTranslation } from "react-i18next";
import { GuestAccessContext } from "@/features/session/accessContext";
import { useStyleMap } from "@/shared/styles";
import { Button, Card, linkStyles } from "@/shared/ui";
import type { RequestAccessProps, RequestSectionProps } from "./types";
import styles from "./RequestSection.module.scss";

function RequestAccess({ classNames }: RequestAccessProps) {
  const guest = useContext(GuestAccessContext);
  if (!guest) return null;

  const action = {
    classNames: linkStyles,
    className: classNames?.action,
    "aria-haspopup": "dialog",
  } as const;
  return (
    <p className={classNames?.access}>
      <Trans
        ns="terms"
        i18nKey="request.access"
        components={{
          login: <Button {...action} onClick={guest.onSignIn} />,
          register: <Button {...action} onClick={guest.onRegister} />,
        }}
      />
    </p>
  );
}

export function RequestSection({
  id,
  headingAs: Heading = "h2",
  children,
  classNames,
}: RequestSectionProps) {
  const { t } = useTranslation("terms");
  const titleId = useId();
  const s = useStyleMap(styles, classNames);

  return (
    <section id={id} className={s.root} aria-labelledby={titleId}>
      <div className={s.intro}>
        <Heading id={titleId} className={s.title}>
          {t("request.submit")}
        </Heading>
        <p className={s.description}>{t("request.intro")}</p>
        <RequestAccess classNames={s} />
      </div>
      <Card className={s.panel} data-preview={children == null ? "" : undefined}>
        {children ?? <span data-selection="ui">{t("request.form")}</span>}
      </Card>
    </section>
  );
}
