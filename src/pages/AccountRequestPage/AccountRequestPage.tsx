import { useTranslation } from "react-i18next";
import { PageTitle } from "@/components/PageTitle/PageTitle";
import { RequestSection } from "@/components/RequestSection/RequestSection";
import { RequestForm } from "@/features/request/RequestForm";
import type { PageProps } from "../types";

export function AccountRequestPage({ classNames }: PageProps) {
  const { t } = useTranslation("terms");
  return (
    <>
      <PageTitle classNames={classNames} showHeading={false}>
        {t("request.submit")}
      </PageTitle>
      <RequestSection headingAs="h1" classNames={classNames}>
        <RequestForm />
      </RequestSection>
    </>
  );
}
