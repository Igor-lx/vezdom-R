import type { UiPageProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { ButtonExamples } from "./ButtonExamples";
import { FieldExamples } from "./FieldExamples";
import { NavigationExamples } from "./NavigationExamples";
import styles from "./UiPage.module.scss";

export function UiPage({ classNames }: UiPageProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  const [blocked, setBlocked] = useState(false);
  return (
    <>
      <PageTitle>{t("ui")}</PageTitle>
      <div className={s.grid}>
        <ButtonExamples blocked={blocked} onToggleFields={() => setBlocked((value) => !value)} />
        <FieldExamples blocked={blocked} />
        <NavigationExamples />
      </div>
    </>
  );
}
