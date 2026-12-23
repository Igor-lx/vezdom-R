import { brand } from "@/shared/i18n/glossary";
import type { FooterProps } from "./types";
import { useStyleMap } from "@/shared/styles";
import { languages } from "@/shared/i18n/glossary";
import styles from "./Footer.module.scss";

export function Footer({ lang, children, classNames }: FooterProps) {
  const s = useStyleMap(styles, classNames);
  return (
    <footer className={s.footer}>
      <span>{brand}</span>
      {children}
      <span>{languages[lang]}</span>
    </footer>
  );
}
