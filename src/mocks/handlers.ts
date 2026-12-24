import type { Identified } from "./types";
import { http, HttpResponse, delay } from "msw";
import { defaultLocale, parseLocale } from "@/shared/config/locale";
import { sessionFor, companies, bookings, examples } from "./data/scenarios";
import { store } from "./store";
import { requestSchema } from "@/services/contracts";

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
export const handlers = [
  http.get("/api/cabinets", ({ request }) => {
    const { searchParams } = new URL(request.url);
    const locale = parseLocale(searchParams.get("country"), searchParams.get("lang"));
    const { profile, method } = store.get();
    const history = profile === "history" || (profile === "guest" && store.requests().length > 0);
    return HttpResponse.json(sessionFor(profile, locale ?? defaultLocale, history, method));
  }),
  ...["/api/portal/logout", "/api/rentals/logout", "/api/workflow/admin/logout"].map((path) =>
    http.post(path, () => {
      store.update({ profile: "guest" });
      return HttpResponse.json({ ok: true });
    }),
  ),
  http.get(
    "/api/portal/requests",
    async () =>
      (await simulate()) ?? HttpResponse.json({ requests: list(store.requests(), examples) }),
  ),
  http.get(
    "/api/rentals/companies",
    async () => (await simulate()) ?? HttpResponse.json({ companies: list(companies) }),
  ),
  http.get(
    "/api/rentals/mine",
    async () =>
      (await simulate()) ??
      HttpResponse.json({
        bookings: list(store.get().profile === "guest" ? [] : bookings, bookings),
      }),
  ),
  http.post("/api/service-requests", async ({ request }) => {
    const scenario = store.get();
    const error = await simulate();
    if (error) return error;
    const body = requestSchema.safeParse(await request.json().catch(() => null));
    if (!body.success) return HttpResponse.json({ error: "invalid_request" }, { status: 400 });
    // Never assign a delayed request to another user after a scenario change or reset.
    if (scenario !== store.get())
      return HttpResponse.json({ error: "scenario_changed" }, { status: 409 });
    const id = store.create(body.data);
    return id
      ? HttpResponse.json({ id, demo: true }, { status: 201 })
      : HttpResponse.json({ error: "key_conflict" }, { status: 409 });
  }),
  http.all("/api/*", () => HttpResponse.json({ error: "mock_not_implemented" }, { status: 501 })),
];
