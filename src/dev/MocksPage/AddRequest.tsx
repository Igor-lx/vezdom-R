import type { AddRequestProps, RequestFields } from "./types";
import { useStyleMap } from "@/shared/styles";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button, Input } from "@/shared/ui";
import { api } from "@/services/api";
import styles from "./MocksPage.module.scss";

export function AddRequest({ lang, disabled, classNames }: AddRequestProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("dev");
  const client = useQueryClient();
  const { register, handleSubmit, reset } = useForm<RequestFields>();
  const mutation = useMutation({
    mutationFn: (message: string) =>
      api.createRequest({
        message,
        language: lang,
        category: "home",
        city: "Budva",
        request_key: crypto.randomUUID(),
      }),
    onSuccess: () => {
      reset();
      void client.invalidateQueries({ queryKey: ["data", "requests"] });
    },
  });
  return (
    <form
      className={s.form}
      onSubmit={handleSubmit(({ message }) => mutation.mutate(message.trim()))}
    >
      <Input
        label={t("testRequest")}
        placeholder={t("sampleRequest")}
        {...register("message")}
        required
        pattern=".*\S.*"
        disabled={mutation.isPending}
      />
      <Button type="submit" loading={mutation.isPending} disabled={disabled}>
        {t("add")}
      </Button>
      {mutation.isError && <span role="alert">{t("createError")}</span>}
    </form>
  );
}
