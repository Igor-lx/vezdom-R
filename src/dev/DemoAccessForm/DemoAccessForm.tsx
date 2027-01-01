import { useState, useMemo } from "react";
import { mapSession } from "@/entities/session";
import { AccessFlow } from "@/features/session/AccessFlow";
import styles from "./TelegramPicker.module.scss";
import { defaultEmail } from "@/mocks/data/scenarios";
import { confirmEmailCode, requestEmailCode } from "@/mocks/emailCode";
import { store } from "@/mocks/store";
import { usePublishSession } from "@/mocks/useScenario";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { TelegramPicker } from "./TelegramPicker";
import type { DemoAccessDialogProps } from "./types";

export default function DemoAccessDialog({ onConfirmed, ...frame }: DemoAccessDialogProps) {
  const locale = useSiteLocale();
  const publish = usePublishSession();
  const classNames = useMemo(
    () => ({ picker: styles.root, ...frame.classNames }),
    [frame.classNames],
  );
  // Bind the choice to the session that opened this dialog, even if the scenario changes.
  const [revision] = useState(() => store.get().revision);
  const [accounts] = useState(() =>
    frame.mode === "switchTelegram" ? store.telegramAccounts() : [],
  );
  return (
    <AccessFlow
      {...frame}
      classNames={classNames}
      defaultEmail={defaultEmail}
      onRequestCode={requestEmailCode}
      onTelegram={() => store.verify({ method: "telegram" }, revision)}
      onEmail={({ email, code }) =>
        confirmEmailCode(email, code) ? store.verify({ method: "email", email }, revision) : null
      }
      renderPicker={(select) => (
        <TelegramPicker
          accounts={accounts}
          onSelect={(account) => select(store.verify({ method: "telegram", account }, revision))}
        />
      )}
      onSuccess={(intent) => {
        onConfirmed(intent, mapSession(publish(locale)));
        frame.onClose();
      }}
    />
  );
}
