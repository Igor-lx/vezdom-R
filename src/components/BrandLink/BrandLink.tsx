import clsx from "clsx";
import { href } from "@/shared/config/routes";
import { focusWithoutScroll } from "@/shared/focus";
import { brand } from "@/shared/i18n/glossary";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { Link } from "@/shared/ui";
import type { BrandLinkProps } from "./types";
import styles from "./BrandLink.module.scss";

export function BrandLink({ background, classNames, ref, focusTarget }: BrandLinkProps) {
  const locale = useSiteLocale();
  const s = useStyleMap(styles, classNames);

  return (
    <Link
      ref={ref}
      to={href("forCustomers", locale)}
      end
      aria-label={brand}
      className={clsx(s.root, s[background])}
      onClick={(event) => {
        if (
          event.button === 0 &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.shiftKey &&
          !event.altKey
        ) {
          focusWithoutScroll(focusTarget?.current);
          window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }
      }}
    >
      <svg className={s.mark} viewBox="0 0 148 44" aria-hidden="true">
        <use href="/brand/logo.svg#logo" />
      </svg>
    </Link>
  );
}
