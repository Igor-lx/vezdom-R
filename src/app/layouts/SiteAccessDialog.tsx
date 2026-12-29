import { useNavigate } from "react-router-dom";
import DemoAccessDialog from "@/dev/DemoAccessForm/DemoAccessForm";
import { accessDestination } from "@/features/session/model";
import type { DialogFrame } from "@/features/session/types";
import { href } from "@/shared/config/routes";
import { usePageContext } from "@/shared/navigation/usePageContext";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";

// Only an open dialog needs the current route for registration.
export default function SiteAccessDialog(frame: DialogFrame) {
  const onProfile = usePageContext().id === "profile";
  const locale = useSiteLocale();
  const navigate = useNavigate();
  return (
    <DemoAccessDialog
      {...frame}
      onConfirmed={(intent, session) => {
        if (frame.mode === "switchTelegram") return;
        const target = accessDestination(intent, session);
        if (target && !onProfile) void navigate(href(target, locale));
      }}
    />
  );
}
