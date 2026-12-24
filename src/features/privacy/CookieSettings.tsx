import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { Button, Checkbox, Dialog, linkStyles } from "@/shared/ui";
import type { CookieSettingsProps } from "./types";
import styles from "./CookieSettings.module.scss";

// A demo preference only. No tracking script reads it.
const key = "vezdom.demo.analytics";

export function CookieSettings({ classNames }: CookieSettingsProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [failed, setFailed] = useState(false);
  function show() {
    setFailed(false);
    try {
      setAnalytics(localStorage.getItem(key) === "true");
    } catch {
      setAnalytics(false);
    }
    setOpen(true);
  }
  function save(enabled: boolean) {
    try {
      localStorage.setItem(key, String(enabled));
      setOpen(false);
    } catch {
      setFailed(true);
    }
  }
  const title = t("cookie.settings", { ns: "terms" });
  return (
    <>
      <Button className={s.trigger} classNames={linkStyles} aria-haspopup="dialog" onClick={show}>
        {title}
      </Button>
      {open && (
        <Dialog open title={title} closeLabel={t("close")} onClose={() => setOpen(false)}>
          <p>{t("cookie.description", { ns: "terms" })}</p>
          <Checkbox
            label={t("cookie.analytics", { ns: "terms" })}
            checked={analytics}
            onChange={(event) => setAnalytics(event.target.checked)}
          />
          {failed && (
            <p role="alert" className={s.error}>
              {t("cookie.failed", { ns: "terms" })}
            </p>
          )}
          <div className={s.actions}>
            <Button variant="outline" onClick={() => save(false)}>
              {t("cookie.necessary", { ns: "terms" })}
            </Button>
            <Button onClick={() => save(analytics)}>{t("cookie.save", { ns: "terms" })}</Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
