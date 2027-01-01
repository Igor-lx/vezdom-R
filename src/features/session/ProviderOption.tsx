import { useId } from "react";
import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { Checkbox } from "@/shared/ui";
import { providerRegistrationHint } from "./model";
import type { ProviderOptionProps } from "./types";
import styles from "./ProviderOption.module.scss";

export function ProviderOption({ checked, onChange, source, classNames }: ProviderOptionProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const titleId = useId();
  const hintId = useId();
  return (
    <Checkbox
      role="switch"
      classNames={s}
      checked={checked}
      onChange={(event) => onChange(event.currentTarget.checked)}
      aria-labelledby={titleId}
      aria-describedby={hintId}
      label={
        <>
          <span id={titleId} className={s.title}>
            {t("auth.register_provider")}
          </span>
          <span id={hintId} className={s.hint}>
            {t(providerRegistrationHint(source))}
          </span>
        </>
      }
    />
  );
}
