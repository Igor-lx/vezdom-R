import { useTranslation } from "react-i18next";
import { mapSession } from "@/entities/session";
import { AccessMethods } from "@/features/session/AccessMethods";
import type { AccessMethod } from "@/mocks/data/types";
import { useScenario } from "@/mocks/useScenario";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { registerDevTranslations } from "../i18n";
import type { DemoAccessFormProps } from "./types";
import styles from "./DemoAccessForm.module.scss";

registerDevTranslations();
const demoCode = "123456";

export default function DemoAccessForm({ intent, onConfirmed, classNames }: DemoAccessFormProps) {
  const { t } = useTranslation("dev");
  const s = useStyleMap(styles, classNames);
  const locale = useSiteLocale();
  const { signIn } = useScenario();
  function confirm(method: AccessMethod) {
    onConfirmed(mapSession(signIn(method, intent, locale)));
  }
  return (
    <>
      <p className={s.note}>{t("demoAccess")}</p>
      <AccessMethods
        classNames={classNames}
        defaultEmail="demo@example.com"
        codeHint={t("demoCode", { code: demoCode })}
        onTelegram={() => confirm("telegram")}
        onEmail={({ code }) => {
          if (code !== demoCode) return false;
          confirm("email");
          return true;
        }}
      />
    </>
  );
}
