import { useNavigate } from "react-router-dom";
import DemoAccessDialog from "@/dev/DemoAccessForm/DemoAccessForm";
import { accessDestination } from "@/features/session/model";
import type { DialogFrame } from "@/features/session/types";
import { href } from "@/shared/config/routes";
import { usePageContext } from "@/shared/navigation/usePageContext";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";

// Choose the destination only after the account has been confirmed.
export default function SiteAccessDialog(frame: DialogFrame) {
  const onProfile = usePageContext().id === "profile";
  const locale = useSiteLocale();
  const navigate = useNavigate();
  return (
    <DemoAccessDialog
      {...frame}
      onConfirmed={(intent, session) => {
        const source =
          frame.mode === "switchTelegram"
            ? "switchAccount"
            : frame.initialIntent === "provider"
              ? "join"
              : "standard";
        const target = accessDestination(intent, session, source);
        if (!target || (target === "profile" && onProfile)) return;
        // Commit the new route before the old cabinet can redirect on loss of access.
        const options = source === "switchAccount" ? { replace: true, flushSync: true } : undefined;
        void navigate(href(target, locale), options);
      }}
    />
  );
}
