import { useTranslation } from "react-i18next";
import { Card, Input, Select, Textarea } from "@/shared/ui";
import s from "./UiPage.module.scss";

export function FieldExamples({ blocked }: { blocked: boolean }) {
  const { t } = useTranslation("dev");
  return (
    <Card className={s.stack}>
      <h2>{t("fields")}</h2>
      <Input label={t("name")} placeholder={t("exampleName")} disabled={blocked} />
      <Select label={t("city")} disabled={blocked}>
        <option>Budva</option>
        <option>Kotor</option>
        <option>Tivat</option>
      </Select>
      <Textarea label={t("comment")} disabled={blocked} placeholder={t("message")} />
      <Input
        label={t("email")}
        type="email"
        disabled={blocked}
        defaultValue="demo@"
        error={t("exampleError")}
      />
    </Card>
  );
}
