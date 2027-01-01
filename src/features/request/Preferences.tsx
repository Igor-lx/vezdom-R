import { useTranslation } from "react-i18next";
import { paymentOptions, requestLimits } from "@/shared/config/runtime/request";
import { useStyleMap } from "@/shared/styles";
import { Accordion, Input, Select } from "@/shared/ui";
import { BudgetFields } from "./BudgetFields";
import type { PreferencesProps } from "./types";
import styles from "./Preferences.module.scss";

export function Preferences({ register, control, ref, children, classNames }: PreferencesProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const items = [
    {
      id: "preferences",
      ref,
      label: (
        <span>
          <span className={s.title}>{t("request.more")}</span>
          <span className={s.examples}>{t("request.details")}</span>
        </span>
      ),
      content: (
        <>
          <div className={s.pair}>
            <Input
              {...register("timing")}
              label={t("request.timing")}
              maxLength={requestLimits.timing}
              placeholder={t("request.period")}
            />
            <BudgetFields register={register} control={control} />
          </div>
          <Select {...register("payment")} label={t("request.payment")}>
            {paymentOptions.map((option) => (
              <option value={option} key={option}>
                {t(`request.payment.${option}`)}
              </option>
            ))}
          </Select>
          {children}
        </>
      ),
    },
  ];
  return <Accordion classNames={s} items={items} />;
}
