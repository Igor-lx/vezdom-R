import { ImagePlus, X } from "lucide-react";
import { useCallback, useId, useRef, type RefCallback } from "react";
import { useController } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { photoMegabytes, photoTypes } from "@/shared/config/runtime/request";
import { useRootClass, useStyleMap } from "@/shared/styles";
import { Button, FilePicker } from "@/shared/ui";
import { validatePhoto } from "./model";
import type { TaskPhotoProps, TaskImage } from "./types";
import styles from "./TaskPhoto.module.scss";

const accept = photoTypes.join(",");
const size = { size: photoMegabytes };
const rules = { validate: validatePhoto };

export function TaskPhoto({ control, setValue, classNames }: TaskPhotoProps) {
  const s = useStyleMap(styles, classNames);
  const { t } = useTranslation("terms");
  const id = useId();
  const {
    field,
    fieldState: { error, isValidating },
  } = useController({ control, name: "photo", rules });
  const file = field.value;
  const picker = useRootClass(s.picker);
  const input = useRef<HTMLInputElement>(null);
  const preview = useCallback<RefCallback<HTMLImageElement>>(
    (image) => {
      if (!file || !image) return;
      const url = URL.createObjectURL(file);
      image.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );

  function choose(photo: TaskImage) {
    setValue("photo", photo, { shouldDirty: true, shouldValidate: true });
  }
  const label = t("request.photo");
  const note = t("request.photo.types", size);
  return (
    <div className={s.root}>
      <FilePicker
        name={field.name}
        ref={(node) => {
          input.current = node;
          field.ref(node);
        }}
        classNames={picker}
        accept={accept}
        aria-label={label}
        aria-invalid={Boolean(error)}
        aria-describedby={id}
        onPick={choose}
      >
        {file && !error && !isValidating ? (
          <img ref={preview} alt="" className={s.thumb} />
        ) : (
          <ImagePlus aria-hidden="true" />
        )}
        <span className={s.caption}>
          <span>{file ? file.name : label}</span>
          <small>{note}</small>
        </span>
      </FilePicker>
      {file && (
        <Button
          className={s.remove}
          variant="text"
          size="small"
          icon={<X />}
          aria-label={t("request.photo.remove")}
          onClick={() => {
            choose(null);
            input.current?.focus();
          }}
        />
      )}
      <div id={id} className={s.note}>
        {error && (
          <p className={s.error} role="alert">
            {t(error.message === "size" ? "request.error.size" : "request.error.photo", size)}
          </p>
        )}
        <p>{t("request.photo.privacy")}</p>
      </div>
    </div>
  );
}
