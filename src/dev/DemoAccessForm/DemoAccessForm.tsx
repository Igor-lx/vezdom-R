import { useTranslation } from "react-i18next";
import { mapSession } from "@/entities/session";
import { AccessDialog } from "@/features/session/AccessDialog";
import { AccessMethods } from "@/features/session/AccessMethods";
import type { AccessMethod } from "@/mocks/data/types";
import { useDemoSignIn } from "@/mocks/useScenario";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { registerDevTranslations } from "../i18n";
import type { DemoAccessDialogProps, DemoAccessFormProps } from "./types";

registerDevTranslations();
const demoCode = "123456";

export default function DemoAccessDialog({ onConfirmed, ...frame }: DemoAccessDialogProps) {
  return (
    <AccessDialog {...frame}>
      {(intent, afterSubmit) => (
        <DemoAccessForm
          intent={intent}
          afterSubmit={afterSubmit}
          onConfirmed={(session) => onConfirmed(intent, session)}
        />
      )}
    </AccessDialog>
  );
}

function DemoAccessForm({ intent, afterSubmit, onConfirmed, classNames }: DemoAccessFormProps) {
  const { t } = useTranslation("dev");
  const locale = useSiteLocale();
  const signIn = useDemoSignIn();
  function confirm(method: AccessMethod) {
    onConfirmed(mapSession(signIn(method, intent, locale)));
  }
  return (
    <AccessMethods
      afterSubmit={afterSubmit}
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
  );
}
