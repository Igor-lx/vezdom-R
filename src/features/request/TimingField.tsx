import { useController } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { htmlLanguage } from "@/shared/config/locale";
import { requestLimits } from "@/shared/config/runtime/request";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { DateRangePicker, Input } from "@/shared/ui";
import { formatTiming, parseTiming, requestDateBounds } from "./timing";
import type { TimingFieldProps } from "./types";

export function TimingField({ control, classNames }: TimingFieldProps) {
  const { field } = useController({ name: "timing", control });
  const { lang } = useSiteLocale();
  const { t } = useTranslation("terms");
  const labels = {
    open: t("calendar.open"),
    start: t("calendar.start"),
    end: t("calendar.end"),
    optional: t("calendar.optional"),
    month: t("calendar.month"),
    previous: t("calendar.previous"),
    next: t("calendar.next"),
    clear: t("calendar.clear"),
    reset: t("calendar.reset"),
    clearRange: t("calendar.clearRange"),
    clearEnd: t("calendar.clearEnd"),
    cancel: t("cancel", { ns: "translation" }),
    apply: t("calendar.apply"),
  };
  const value = field.value ?? "";
  return (
    <Input
      {...field}
      value={value}
      label={t("request.timing")}
      maxLength={requestLimits.timing}
      placeholder={t("request.period")}
      classNames={classNames}
      endAction={
        <DateRangePicker
          labels={labels}
          locale={htmlLanguage(lang)}
          bounds={requestDateBounds}
          value={parseTiming(value)}
          onChange={(range) => field.onChange(formatTiming(range))}
        />
      }
    />
  );
}
