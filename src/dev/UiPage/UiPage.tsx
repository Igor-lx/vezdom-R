import type { UiPageProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { Palette, ColourDetails } from "./Foundations/Palette";
import { Typography } from "./Foundations/Typography";
import { Metrics } from "./Foundations/Metrics";
import { useTokenValues } from "./Foundations/useTokenValues";
import { ButtonExamples } from "./ButtonExamples";
import { ButtonStates } from "./ButtonStates";
import { FieldExamples } from "./FieldExamples";
import { NavigationExamples } from "./NavigationExamples";
import styles from "./UiPage.module.scss";

export function UiPage({ classNames }: UiPageProps) {
  const { t } = useTranslation("dev");
  const values = useTokenValues();
  return (
    <>
      <PageTitle>{t("ui")}</PageTitle>
      <Palette values={values} />
      <InteractiveExamples classNames={classNames} />
      <ColourDetails values={values} />
      <Typography values={values} />
      <Metrics values={values} />
    </>
  );
}

function InteractiveExamples({ classNames }: UiPageProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  const [blocked, setBlocked] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  return (
    <>
      <h2>{t("controls")}</h2>
      <div className={s.grid}>
        <ButtonExamples
          blocked={blocked}
          onToggleFields={() => setBlocked((value) => !value)}
          dialogOpen={dialogOpen}
          onDialogChange={setDialogOpen}
        />
        <FieldExamples blocked={blocked} />
        <NavigationExamples />
      </div>
      <ButtonStates onExample={() => setDialogOpen(true)} />
    </>
  );
}
