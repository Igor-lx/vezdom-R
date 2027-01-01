import { useTranslation } from "react-i18next";
import { Button } from "@/shared/ui";
import type { ProviderButtonProps } from "./types";
import { useBecomeProvider } from "./useBecomeProvider";

export function BecomeProviderButton({
  className,
  classNames,
  showFailure,
  errorClassName,
}: ProviderButtonProps) {
  const { t } = useTranslation("terms");
  const { start, pending, failed, opensDialog } = useBecomeProvider();
  return (
    <>
      <Button
        className={className}
        classNames={classNames}
        onClick={start}
        loading={pending}
        disabled={!start}
        aria-haspopup={opensDialog ? "dialog" : undefined}
        title={failed ? t("join.failed") : undefined}
      >
        {failed ? t("retry", { ns: "translation" }) : t("provider.become")}
      </Button>
      {failed && showFailure && (
        <p role="alert" className={errorClassName}>
          {t("join.failed")}
        </p>
      )}
    </>
  );
}
