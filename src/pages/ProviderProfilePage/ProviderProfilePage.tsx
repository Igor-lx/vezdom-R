import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { useSessionSelection } from "@/entities/session";
import { selectProviderScope } from "@/features/session/model";
import { useProviderChange } from "@/features/session/useProviderChange";
import { useStyleMap } from "@/shared/styles";
import { Button, Card } from "@/shared/ui";
import type { ProviderProfilePageProps } from "./types";
import styles from "./ProviderProfilePage.module.scss";

export function ProviderProfilePage({ classNames }: ProviderProfilePageProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const state = useSessionSelection(selectProviderScope);
  const scope = state.status === "ready" ? state.value : null;
  const { submit, pending, failed } = useProviderChange("submitProviderProfile", scope);
  return (
    <>
      <PageTitle classNames={classNames}>{t("provider.profile")}</PageTitle>
      <div className={s.content}>
        <Card className={s.preview}>
          <span data-selection="ui">{t("profile.form")}</span>
        </Card>
        {failed && (
          <p className={s.failure} role="alert">
            {t("profile.submit_failed")}
          </p>
        )}
        <Button className={s.submit} onClick={submit} disabled={!scope} loading={pending}>
          {t("profile.submit")}
        </Button>
      </div>
    </>
  );
}
