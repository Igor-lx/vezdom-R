import { Clock3, RotateCw } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, linkStyles } from "@/shared/ui";
import type { ResendCodeProps } from "./types";

const secondMs = 1000;
const secondsPerMinute = 60;

function remainingSeconds(deadline: number) {
  return Math.max(0, Math.ceil((deadline - Date.now()) / secondMs));
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / secondsPerMinute);
  return `${minutes}:${String(seconds % secondsPerMinute).padStart(2, "0")}`;
}

export function ResendCode({ resendAt, pending, onResend, className }: ResendCodeProps) {
  const { t } = useTranslation("terms");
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
    <Button
      className={className}
      classNames={linkStyles}
      icon={waiting ? <Clock3 /> : <RotateCw />}
      disabled={waiting}
      loading={pending}
      onClick={onResend}
    >
      {waiting ? t("auth.resend_wait", { time: formatTime(seconds) }) : t("auth.resend")}
    </Button>
  );
}
