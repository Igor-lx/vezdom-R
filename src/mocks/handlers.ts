import type { Identified } from "./types";
import { http, HttpResponse, delay } from "msw";
import { API_PREFIX, apiEndpoints } from "@/shared/config/runtime/api";
import { defaultLocale, parseLocale } from "@/shared/config/locale";
import { companies, bookings, examples } from "./data/scenarios";
import { store } from "./store";
import { requestSchema, sessionRevisionSchema } from "@/services/contracts";

async function simulate() {
  const { delay: ms, mode } = store.get();
  if (ms) await delay(ms);
  if (mode === "offline") return HttpResponse.error();
  if (mode === "error" || mode === "forbidden")
    return HttpResponse.json({ error: mode }, { status: mode === "error" ? 500 : 403 });
}
function list<T extends Identified>(records: T[], samples: T[] = records) {
  const { mode } = store.get();
  if (mode === "empty") return [];
  if (mode !== "many") return records;
  const source = records.length ? records : samples;
  if (!source.length) return [];
  return Array.from({ length: 30 }, (_, i) => ({
    ...source[i % source.length],
    id: "BULK-" + (i + 1),
  }));
}
function sessionResponse(request: Request) {
  const { searchParams } = new URL(request.url);
  const locale = parseLocale(searchParams.get("country"), searchParams.get("lang"));
  return HttpResponse.json(store.session(locale ?? defaultLocale));
}

export const handlers = [
  http.get(apiEndpoints.session, ({ request }) => sessionResponse(request)),
  http.post(apiEndpoints.becomeProvider, async ({ request }) => {
    const body = sessionRevisionSchema.safeParse(await request.json().catch(() => null));
    const error = await simulate();
    if (error) return error;
    if (!body.success || !store.becomeProvider(body.data.session_revision))
      return HttpResponse.json({ error: "session_changed" }, { status: 409 });
    return sessionResponse(request);
  }),
  ...Object.values(apiEndpoints.logout).map((path) =>
    http.post(path, async ({ request }) => {
      const body = sessionRevisionSchema.safeParse(await request.json().catch(() => null));
      if (!body.success || body.data.session_revision !== store.get().revision)
        return HttpResponse.json({ error: "session_changed" }, { status: 409 });
      store.update({ profile: "guest" });
      return HttpResponse.json({ ok: true });
    }),
  ),
  http.get(
    apiEndpoints.requests,
    async () =>
      (await simulate()) ?? HttpResponse.json({ requests: list(store.requests(), examples) }),
  ),
  http.get(
    apiEndpoints.companies,
    async () => (await simulate()) ?? HttpResponse.json({ companies: list(companies) }),
  ),
  http.get(
    apiEndpoints.bookings,
    async () =>
      (await simulate()) ??
      HttpResponse.json({
        bookings: list(store.get().profile === "guest" ? [] : bookings, bookings),
      }),
  ),
  http.post(apiEndpoints.createRequest, async ({ request }) => {
    const scenario = store.get();
    const error = await simulate();
    if (error) return error;
    const payload: unknown = await request.json().catch(() => null);
    const owner = sessionRevisionSchema.safeParse(payload);
    const body = requestSchema.safeParse(payload);
    if (!body.success) return HttpResponse.json({ error: "invalid_request" }, { status: 400 });
    // Never assign a delayed request to another user after a scenario change or reset.
    if (
      !owner.success ||
      owner.data.session_revision !== scenario.revision ||
      scenario !== store.get()
    )
      return HttpResponse.json({ error: "scenario_changed" }, { status: 409 });
    const id = store.create(body.data);
    return id
      ? HttpResponse.json({ id, demo: true }, { status: 201 })
      : HttpResponse.json({ error: "key_conflict" }, { status: 409 });
  }),
  http.all(API_PREFIX + "*", () =>
    HttpResponse.json({ error: "mock_not_implemented" }, { status: 501 }),
  ),
];
