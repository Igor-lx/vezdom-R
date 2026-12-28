import { PageTitle } from "@/components/PageTitle/PageTitle";
import { useStyleMap } from "@/shared/styles";
import type { InformationLayoutProps } from "./types";
import styles from "./InformationLayout.module.scss";

export function InformationLayout({ heading, children, classNames }: InformationLayoutProps) {
  const s = useStyleMap(styles, classNames);
  return (
    <>
      <PageTitle classNames={classNames}>{heading}</PageTitle>
      <article className={s.content}>{children}</article>
    </>
  );
}
