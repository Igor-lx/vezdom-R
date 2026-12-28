import { useState } from "react";
import { useTranslation } from "react-i18next";
import { storageKeys } from "@/shared/config/runtime/storage";
import { useStyleMap } from "@/shared/styles";
import { Button, Checkbox, Dialog, linkStyles } from "@/shared/ui";
import type { CookieDraft, CookieSettingsProps } from "./types";
import styles from "./CookieSettings.module.scss";

// A demo preference only. No tracking script reads it.
function readAnalytics() {
  try {
    return localStorage.getItem(storageKeys.analyticsPreference) === "true";
  } catch {
    return false;
  }
}

export function CookieSettings({ classNames }: CookieSettingsProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation();
  const [draft, setDraft] = useState<CookieDraft>(null);
  function show() {
    setDraft({ analytics: readAnalytics(), failed: false });
  }
  function save(enabled: boolean) {
    try {
      localStorage.setItem(storageKeys.analyticsPreference, String(enabled));
      setDraft(null);
    } catch {
      setDraft({ analytics: enabled, failed: true });
    }
  }
  const title = t("cookie.settings", { ns: "terms" });
  return (
    <>
      <Button className={s.trigger} classNames={linkStyles} aria-haspopup="dialog" onClick={show}>
        {title}
      </Button>
      {draft && (
        <Dialog open title={title} closeLabel={t("close")} onClose={() => setDraft(null)}>
          <p>{t("cookie.description", { ns: "terms" })}</p>
          <Checkbox
            label={t("cookie.analytics", { ns: "terms" })}
            checked={draft.analytics}
            onChange={(event) => setDraft({ analytics: event.target.checked, failed: false })}
          />
          {draft.failed && (
            <p role="alert" className={s.error}>
              {t("cookie.failed", { ns: "terms" })}
            </p>
          )}
          <div className={s.actions}>
            <Button variant="outline" onClick={() => save(false)}>
              {t("cookie.necessary", { ns: "terms" })}
            </Button>
            <Button onClick={() => save(draft.analytics)}>
              {t("cookie.save", { ns: "terms" })}
            </Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
