import type { z } from "zod";

let apiFetch: typeof fetch = (...args) => fetch(...args);

export function setApiFetch(transport: typeof fetch) {
  apiFetch = transport;
}

export class ApiError extends Error {
  constructor(status: number) {
    super("HTTP " + status);
    this.status = status;
  }
  readonly status: number;
}
export async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  signal?: AbortSignal,
  body?: unknown,
) {
  const response = await apiFetch(path, {
    signal,
    credentials: "same-origin",
    cache: "no-store",
    ...(body === undefined
      ? {}
      : {
          method: "POST",
          headers: {
            "X-VEZDOM-Request": "1",
            ...(body instanceof FormData ? {} : { "Content-Type": "application/json" }),
          },
          body: body instanceof FormData ? body : JSON.stringify(body),
        }),
  });
  if (!response.ok) throw new ApiError(response.status);
  return schema.parse(await response.json());
}
