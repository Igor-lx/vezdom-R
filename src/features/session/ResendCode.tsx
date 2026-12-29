import { RotateCw } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { Button, linkStyles } from "@/shared/ui";
import type { ResendCodeProps } from "./types";
import styles from "./AccessMethods.module.scss";

const secondMs = 1000;
const secondsPerMinute = 60;

function remainingSeconds(deadline: number) {
  return Math.max(0, Math.ceil((deadline - Date.now()) / secondMs));
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / secondsPerMinute);
  return `${minutes}:${String(seconds % secondsPerMinute).padStart(2, "0")}`;
}

export function ResendCode({ resendAt, pending, onResend, classNames }: ResendCodeProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const timerId = useId();
  const [seconds, setSeconds] = useState(() => remainingSeconds(resendAt));
  useEffect(() => {
    function tick() {
      const remaining = remainingSeconds(resendAt);
      setSeconds(remaining);
      if (!remaining) window.clearInterval(timer);
    }
    const timer = window.setInterval(tick, secondMs);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [resendAt]);

  const waiting = seconds > 0;
  return (
    <>
      <Button
        className={s.resend}
        classNames={linkStyles}
        icon={<RotateCw />}
        disabled={waiting}
        loading={pending}
        aria-describedby={waiting ? timerId : undefined}
        onClick={onResend}
      >
        {t("auth.resend")}
      </Button>
      <span id={timerId} className={s.timer} role="timer" aria-hidden={!waiting}>
        {t("auth.resend_wait", { time: formatTime(seconds) })}
      </span>
    </>
  );
}
