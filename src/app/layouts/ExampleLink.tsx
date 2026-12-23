import { useTranslation } from "react-i18next";
import { useStyleMap } from "@/shared/styles";
import { Link } from "@/shared/ui";
import type { ExampleLinkProps } from "./types";
import styles from "./ExampleLink.module.scss";

export function ExampleLink({ to, classNames }: ExampleLinkProps) {
  const { t } = useTranslation();
  const s = useStyleMap(styles, classNames);
  return (
    <Link className={s.root} to={to}>
      {t("examplePage")}
    </Link>
  );
}
