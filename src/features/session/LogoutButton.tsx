import { LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { Button, linkStyles } from "@/shared/ui";
import type { LogoutButtonProps } from "./types";
import { useLogout } from "./useLogout";
import styles from "./SessionControl.module.scss";

export function LogoutButton({ scope, classNames }: LogoutButtonProps) {
  const { t } = useTranslation();
  const logout = useLogout();
  const s = useStyleMap(styles, classNames);
  return (
    <Button
      className={s.logout}
      classNames={linkStyles}
      icon={<LogOut size={16} />}
      loading={logout.isPending}
      onClick={() => logout.mutate(scope)}
    >
      {t(logout.isError ? "retryLogout" : "logout")}
    </Button>
  );
}
