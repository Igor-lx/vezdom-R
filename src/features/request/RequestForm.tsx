import { CheckCircle2, Trash2 } from "lucide-react";
import {
  createContext,
  useContext,
  useMemo,
  type PropsWithChildren,
  type RefCallback,
} from "react";
import { Trans, useTranslation } from "react-i18next";
import { useCountryPlaceholders } from "@/features/location/useCountryPlaceholders";
import { AccessPrompt } from "@/features/session/AccessPrompt";
import { requestLimits as limits } from "@/shared/config/runtime/request";
import { href } from "@/shared/config/routes";
import { services } from "@/shared/config/services";
import { useActionFocus } from "@/shared/focus";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import { useStyleMap } from "@/shared/styles";
import { Button, Dialog, Input, Link, Select, Textarea } from "@/shared/ui";
import { requiredText } from "@/shared/validation/fields";
import { contactRules, taskRules } from "./model";
import { Preferences } from "./Preferences";
import { TaskPhoto } from "./TaskPhoto";
import { useRequestForm } from "./useRequestForm";
import type { RequestContextValue, RequestFormProps, RequestViewProps } from "./types";
import styles from "./RequestForm.module.scss";

const DraftContext = createContext<RequestContextValue>(null);

const revealFailure: RefCallback<HTMLElement> = (element) => {
  element?.scrollIntoView({ block: "nearest", behavior: "instant" });
};

// Only direct transitions between the two request routes share a draft.
export function RequestDraftScope({ children }: PropsWithChildren) {
  const form = useRequestForm();
  return <DraftContext value={form}>{children}</DraftContext>;
}

export function RequestForm(props: RequestFormProps) {
  const form = useContext(DraftContext);
  return form ? <RequestView form={form} {...props} /> : <StandaloneForm {...props} />;
}

function StandaloneForm(props: RequestFormProps) {
  const form = useRequestForm();
  return <RequestView form={form} {...props} />;
}

function RequestView({ form, classNames, reserveAccessSpace }: RequestViewProps) {
  const { t } = useTranslation("terms");
  const s = useStyleMap(styles, classNames);
  const receiptClasses = useMemo(() => ({ content: s.receiptContent }), [s.receiptContent]);
  const clearLabel = t("request.clear");
  const placeholders = useCountryPlaceholders();
  const locale = useSiteLocale();
  const {
    details,
    register,
    control,
    setValue,
    errors,
    pending,
    enabled,
    sent,
    failed,
    onSubmit,
    closeReceipt,
    clearForm,
    clearingDisabled,
  } = form;
  const { actionRef, requestFocus } = useActionFocus(sent || !enabled);
  function dismissReceipt() {
    requestFocus();
    closeReceipt();
  }
  const taskError =
    errors.message?.type === "minLength"
      ? t("request.error.short", { min: limits.minMessage })
      : t("request.error.task");
  return (
    <>
      <form
        className={s.root}
        onSubmit={onSubmit}
        aria-label={t("request.form")}
        aria-busy={pending}
        noValidate
      >
        <Button
          variant="text"
          size="small"
          className={s.clear}
          icon={<Trash2 />}
          aria-label={clearLabel}
          title={clearLabel}
          onClick={clearForm}
          disabled={clearingDisabled}
        />
        <fieldset className={s.fields} disabled={pending}>
          <Select
            {...register("category", { required: true })}
            required
            label={t("request.service")}
            error={
              errors.category &&
              t("request.error.category", { other: t("other-services", { ns: "services" }) })
            }
          >
            <option value="" disabled>
              {t("request.choose")}
            </option>
            {services.map(({ category, slug }) => (
              <option key={category} value={category}>
                {t(slug, { ns: "services" })}
              </option>
            ))}
          </Select>
          <Input
            {...register("city", requiredText)}
            label={t("request.city")}
            placeholder={placeholders.city}
            maxLength={limits.city}
            autoComplete="address-level2"
            required
            error={errors.city && t("request.error.city")}
          />
          <Textarea
            {...register("message", taskRules)}
            label={t("request.task")}
            placeholder={t("request.example")}
            rows={6}
            minLength={limits.minMessage}
            maxLength={limits.message}
            required
            error={errors.message && taskError}
          />
          <Preferences register={register} control={control} ref={details}>
            <TaskPhoto control={control} setValue={setValue} />
          </Preferences>
          <div className={s.contacts}>
            <Input
              {...register("name")}
              label={t("request.name")}
              maxLength={limits.name}
              autoComplete="given-name"
              placeholder={t("request.nameHint")}
            />
            <Input
              {...register("contact", contactRules)}
              label={t("request.contact")}
              placeholder={placeholders.contact}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              maxLength={limits.contact}
              error={errors.contact && t("request.error.contact")}
            />
          </div>
        </fieldset>
        <div className={s.bottom}>
          <small className={s.required}>{t("request.required")}</small>
          <Button
            ref={actionRef}
            type="submit"
            className={s.submit}
            disabled={!enabled}
            loading={pending}
          >
            {t("request.send")}
          </Button>
        </div>
        <AccessPrompt intent="customer" reserveSpace={reserveAccessSpace} classNames={s} />
        {failed && (
          <p className={s.failure} role="alert" ref={revealFailure}>
            {t("request.error.send")}
          </p>
        )}
      </form>
      {sent && (
        <Dialog
          open
          classNames={receiptClasses}
          title={
            <span className={s.receiptTitle}>
              <CheckCircle2 aria-hidden="true" />
              {t("request.received")}
            </span>
          }
          closeLabel={t("close", { ns: "translation" })}
          onClose={dismissReceipt}
        >
          <p className={s.receipt}>
            <Trans
              ns="terms"
              i18nKey="request.next"
              values={{ section: t("account.requests") }}
              components={{ requests: <Link to={href("account", locale)} end /> }}
            />
          </p>
        </Dialog>
      )}
    </>
  );
}
