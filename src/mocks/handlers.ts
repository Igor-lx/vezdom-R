import type { Identified } from "./types";
import { http, HttpResponse, delay } from "msw";
import { API_PREFIX, apiEndpoints } from "@/shared/config/runtime/api";
import { defaultLocale, isCountry, parseLocale } from "@/shared/config/locale";
import { companies, bookings, isPersonal, requestExamples } from "./data/scenarios";
import { store } from "./store";
import { customerRequestSchema, requestSchema, sessionRevisionSchema } from "@/services/contracts";

async function readCustomerRequest(request: Request) {
  const data = await request.formData();
  const text = data.get("request");
  if (typeof text !== "string") return null;
  const fields: unknown = JSON.parse(text);
  if (!fields || typeof fields !== "object") return null;
  return { ...fields, photo: data.get("photo") };
}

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
  ...(["becomeProvider", "submitProviderProfile"] as const).map((operation) =>
    http.post(apiEndpoints[operation], async ({ request }) => {
      const body = sessionRevisionSchema.safeParse(await request.json().catch(() => null));
      const error = await simulate();
      if (error) return error;
      if (!body.success || !store[operation](body.data.session_revision))
        return HttpResponse.json({ error: "session_changed" }, { status: 409 });
      return sessionResponse(request);
    }),
  ),
  ...Object.values(apiEndpoints.logout).map((path) =>
    http.post(path, async ({ request }) => {
      const body = sessionRevisionSchema.safeParse(await request.json().catch(() => null));
      if (!body.success || body.data.session_revision !== store.get().revision)
        return HttpResponse.json({ error: "session_changed" }, { status: 409 });
      store.update({ profile: "guest" });
      return HttpResponse.json({ ok: true });
    }),
  ),
  http.get(apiEndpoints.requests, async ({ request }) => {
    const scenario = store.get();
    if (!isPersonal(scenario.profile)) return new HttpResponse(null, { status: 401 });
    const country = new URL(request.url).searchParams.get("country");
    if (!isCountry(country)) return new HttpResponse(null, { status: 400 });
    const error = await simulate();
    if (error) return error;
    if (scenario.revision !== store.get().revision) return new HttpResponse(null, { status: 409 });
    return HttpResponse.json({ requests: list(store.requests(country), requestExamples[country]) });
  }),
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
    if (!isPersonal(scenario.profile)) return new HttpResponse(null, { status: 401 });
    const error = await simulate();
    if (error) return error;
    const multipart = request.headers.get("content-type")?.startsWith("multipart/form-data");
    const payload: unknown = await (
      multipart ? readCustomerRequest(request) : request.json()
    ).catch(() => null);
    const owner = sessionRevisionSchema.safeParse(payload);
    const body = (multipart ? customerRequestSchema : requestSchema).safeParse(payload);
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
