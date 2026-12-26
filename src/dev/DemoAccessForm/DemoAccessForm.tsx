import { useState } from "react";
import { useTranslation } from "react-i18next";
import { mapSession } from "@/entities/session";
import { AccessDialog } from "@/features/session/AccessDialog";
import { AccessMethods } from "@/features/session/AccessMethods";
import { defaultEmail } from "@/mocks/data/scenarios";
import type { DemoLogin } from "@/mocks/data/types";
import { store } from "@/mocks/store";
import { useDemoSignIn } from "@/mocks/useScenario";
import type { RegistrationIntent } from "@/services/types";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { registerDevTranslations } from "../i18n";
import { TelegramPicker } from "./TelegramPicker";
import type { DemoAccessDialogProps, DemoAccessFormProps } from "./types";

registerDevTranslations();
const demoCode = "123456";

export default function DemoAccessDialog({ onConfirmed, ...frame }: DemoAccessDialogProps) {
  const locale = useSiteLocale();
  const signIn = useDemoSignIn();
  // Bind the choice to the session that opened this dialog, even if the scenario changes.
  const [revision] = useState(() => store.get().revision);
  const [accounts] = useState(() =>
    frame.mode === "switchTelegram" ? store.telegramAccounts() : [],
  );
  function confirm(login: DemoLogin, intent: RegistrationIntent) {
    const response = signIn(login, intent, locale, revision);
    if (response) onConfirmed(intent, mapSession(response));
    frame.onClose();
  }
  if (frame.mode === "switchTelegram") {
    return (
      <TelegramPicker
        accounts={accounts}
        onClose={frame.onClose}
        onSelect={(account) => confirm({ method: "telegram", account }, "customer")}
      />
    );
  }
  return (
    <AccessDialog {...frame}>
      {(intent, afterSubmit) => (
        <DemoAccessForm afterSubmit={afterSubmit} confirm={(login) => confirm(login, intent)} />
      )}
    </AccessDialog>
  );
}

function DemoAccessForm({ afterSubmit, confirm, classNames }: DemoAccessFormProps) {
  const { t } = useTranslation("dev");
  return (
    <AccessMethods
      afterSubmit={afterSubmit}
      classNames={classNames}
      defaultEmail={defaultEmail}
      codeHint={t("demoCode", { code: demoCode })}
      onTelegram={() => confirm({ method: "telegram" })}
      onEmail={({ email, code }) => {
        if (code !== demoCode) return false;
        confirm({ method: "email", email });
        return true;
      }}
    />
  );
}
