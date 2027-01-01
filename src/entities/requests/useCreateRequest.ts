import { useMutation, useQueryClient } from "@tanstack/react-query";
import { refreshRequestHistory } from "@/services/sessionCache";
import type { CreateRequest, NewRequest } from "@/services/types";
import { useSiteLocale } from "@/shared/navigation/useSiteLocale";
import type { RequestRevision } from "./types";

function isRetry(previous: CreateRequest, fields: NewRequest) {
  // Files have no enumerable fields. Replacing the attachment starts a new request.
  if ("photo" in fields && (!("photo" in previous) || fields.photo !== previous.photo))
    return false;
  return Object.entries(fields).every(([key, value]) => Reflect.get(previous, key) === value);
}

export function useCreateRequest(revision: RequestRevision, onCreated: VoidFunction) {
  const { country, lang } = useSiteLocale();
  const client = useQueryClient();
  const mutationKey = ["createRequest", country, revision] as const;
  const mutation = useMutation({
    mutationKey,
    gcTime: 0,
    retry: false,
    mutationFn: async (body: CreateRequest) => {
      const { api } = await import("@/services/api");
      return api.createRequest(body);
    },
    onSuccess: () => refreshRequestHistory(client),
  });

  function submit(fields: NewRequest) {
    if (revision === null || client.isMutating({ mutationKey, exact: true })) return;
    const previous = mutation.isError && mutation.variables;
    const body =
      previous &&
      previous.country === country &&
      previous.session_revision === revision &&
      isRetry(previous, fields)
        ? previous
        : {
            ...fields,
            country,
            language: lang,
            session_revision: revision,
            request_key: crypto.randomUUID(),
          };
    mutation.mutate(body, { onSuccess: onCreated });
  }

  return {
    submit,
    pending: mutation.isPending,
    failed: mutation.isError,
    sent: mutation.isSuccess,
    clear: mutation.reset,
  };
}
