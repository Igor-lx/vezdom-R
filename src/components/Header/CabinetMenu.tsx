import { Check, UserRound } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSessionSelection } from "@/entities/session";
import { selectPersonalCabinets } from "@/features/session/model";
import { href } from "@/shared/config/routes";
import { usePageContext } from "@/shared/navigation/usePageContext";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { Dropdown, Link, Separator } from "@/shared/ui";
import { isProviderCabinet } from "./model/navigation";
import type { CabinetMenuProps } from "./types";
import styles from "./LocaleMenu.module.scss";

export function CabinetMenu({ classNames }: CabinetMenuProps) {
  const { t } = useTranslation("terms");
  const locale = useSiteLocale();
  const { id } = usePageContext();
  const s = useStyleMap(styles, classNames);
  const state = useSessionSelection(selectPersonalCabinets);
  if (state.status !== "ready" || !state.value) return null;

  const { customer, provider } = state.value;
  const label = t(provider ? "account" : customer);
  const caption = <span className={s.caption}>{label}</span>;
  const account = href("account", locale);
  return (
    <div className={s.cabinet}>
      {provider ? (
        <Dropdown icon={<UserRound />} classNames={s} aria-label={label} label={caption}>
          <Link className={s.link} end to={account}>
            {t(customer)}
            {id === "account" && <Check className={s.check} aria-hidden="true" />}
          </Link>
          <Link className={s.link} end={!isProviderCabinet(id)} to={href(provider.page, locale)}>
            {t(provider.label)}
            {isProviderCabinet(id) && <Check className={s.check} aria-hidden="true" />}
          </Link>
        </Dropdown>
      ) : (
        <Link className={s.trigger} end to={account} aria-label={label} title={label}>
          <span className={s.icon}>
            <UserRound aria-hidden="true" />
          </span>
          {caption}
        </Link>
      )}
      <Separator variant="line" />
    </div>
  );
}
