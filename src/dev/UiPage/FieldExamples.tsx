import type { FieldExamplesProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { useTranslation } from "react-i18next";
import { Card, Input, Select, Textarea } from "@/shared/ui";
import styles from "./UiPage.module.scss";

export function FieldExamples({ blocked, classNames }: FieldExamplesProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  return (
    <Card className={s.stack}>
      <h2>{t("fields")}</h2>
      <Input label={t("name")} placeholder={t("exampleName")} disabled={blocked} />
      <Select label={t("city")} disabled={blocked}>
        <option value="Budva">{t("budva")}</option>
        <option value="Kotor">{t("kotor")}</option>
        <option value="Tivat">{t("tivat")}</option>
      </Select>
      <Textarea label={t("comment")} disabled={blocked} placeholder={t("message")} />
      <Input
        label={t("email")}
        type="email"
        disabled={blocked}
        defaultValue={t("exampleEmail")}
        error={t("exampleError")}
      />
    </Card>
  );
}
