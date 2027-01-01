import { ChevronDown } from "lucide-react";
import { useFormState, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { acceptsCurrency, currencyOptions } from "@/shared/config/countries";
import { requestLimits } from "@/shared/config/runtime/request";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { Input, Select } from "@/shared/ui";
import { budgetRules } from "./model";
import type { BudgetFieldsProps } from "./types";
import styles from "./BudgetFields.module.scss";

export function BudgetFields({ register, control, classNames }: BudgetFieldsProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const { country } = useSiteLocale();
  const options = currencyOptions(country);
  const hasAmount = useWatch({ control, name: "budget", compute: Boolean });
  const { errors } = useFormState({ control, name: ["budget", "currency"] });
  const currency = register("currency", {
    validate: (value, fields) => !fields.budget || acceptsCurrency(country, value),
  });
  const currencyField = {
    ...currency,
    label: t("request.currency"),
    className: s.currency,
    error: errors.currency && t("request.error.currency"),
  };
  return (
    <div className={s.root}>
      <Input
        {...register("budget", budgetRules)}
        label={t("request.budget")}
        placeholder={t("request.estimate")}
        inputMode="decimal"
        maxLength={requestLimits.budget}
        error={errors.budget && t("request.error.budget")}
      />
      {options.length === 1 ? (
        <Input {...currencyField} endIcon={ChevronDown} readOnly />
      ) : (
        <Select {...currencyField} required={hasAmount}>
          {options.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </Select>
      )}
    </div>
  );
}
