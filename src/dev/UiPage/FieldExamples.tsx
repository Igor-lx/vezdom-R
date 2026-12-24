import type { FieldExamplesProps } from "./types";
import { useCountryPlaceholders } from "@/features/location/useCountryPlaceholders";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { demoCities } from "../cities";
import { useStyleMap } from "@/shared/styles";
import { useTranslation } from "react-i18next";
import { Card, Input, Select, Textarea } from "@/shared/ui";
import styles from "./UiPage.module.scss";

export function FieldExamples({ blocked, classNames }: FieldExamplesProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  const { country } = useSiteLocale();
  const placeholders = useCountryPlaceholders();
  return (
    <Card className={s.stack}>
      <h3>{t("fields")}</h3>
      <Input
        label={t("name")}
        placeholder={t("exampleName")}
        hint={t("fieldHint")}
        disabled={blocked}
      />
      <Select
        key={country}
        label={t("city", { ns: "translation" })}
        disabled={blocked}
        defaultValue=""
      >
        <option value="" disabled hidden>
          {placeholders.city}
        </option>
        {demoCities[country].map((city) => (
          <option value={city} key={city}>
            {t(city, { ns: "cities" })}
          </option>
        ))}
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
