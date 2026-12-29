import { resolveCaller, withCookie } from "../../../lib/visitor";
import {
  addIdea,
  addWork,
  carryWork,
  deleteIdea,
  deleteWork,
  getDay,
  getSummary,
  listIdeas,
  saveDay,
  searchJournal,
  updateIdea,
  updateWork,
} from "../../../lib/records";
import {
  assertDate,
  assertId,
  assertIdeaStatus,
  assertWatch,
  assertWorkStatus,
  clip,
  HttpError,
  json,
  readJson,
  rejectCrossSite,
  systemOf,
} from "../../../lib/http";
import { LIMITS } from "../../../lib/constants";
import type { IdeaStatus } from "../../../lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ path: string[] }> };

async function handle(method: string, request: Request, context: Context): Promise<Response> {
  const caller = await resolveCaller(request);
  if (caller instanceof Response) return caller;
  if (method !== "GET" && method !== "HEAD") {
    const denied = rejectCrossSite(request);
    if (denied) return withCookie(denied, caller.setCookie);
  }
  const { path } = await context.params;
  if (!path || path.length > 3) return withCookie(json({ error: "Not found." }, 404), caller.setCookie);
  try {
    const response = await dispatch(method, path.join("/"), request, caller.owner, caller.name);
    return withCookie(response, caller.setCookie);
  } catch (error) {
    if (error instanceof HttpError) return withCookie(json({ error: error.message }, error.status), caller.setCookie);
    console.error("journal request failed");
    return withCookie(json({ error: "Could not save that just now." }, 500), caller.setCookie);
  }
}

async function dispatch(
  method: string,
  key: string,
  request: Request,
  owner: string,
  name: string,
): Promise<Response> {
  const url = new URL(request.url);

  if (method === "GET" && (key === "me" || key === "session")) {
    return json({ name: name.trim() || "Engineer" });
  }
  if (method === "GET" && key === "summary") {
    return json(await getSummary(owner));
  }
  if (method === "GET" && key === "day") {
    const date = assertDate(url.searchParams.get("date"));
    const watch = assertWatch(url.searchParams.get("watch"));
    return json(await getDay(owner, date, watch));
  }
  if (method === "POST" && key === "day") {
    const body = await readJson(request);
    const date = assertDate(body.date);
    const watch = assertWatch(body.watch);
    const day = await saveDay(owner, date, watch, {
      voyage: clip(body.voyage, LIMITS.voyage, "Passage"),
      plantNote: clip(body.plantNote, LIMITS.note, "Plant note"),
      handover: clip(body.handover, LIMITS.note, "Handover"),
    });
    return json({ day });
  }
  if (method === "GET" && key === "ideas") {
    const raw = url.searchParams.get("status");
    const status: IdeaStatus | null = raw ? assertIdeaStatus(raw) : null;
    return json(await listIdeas(owner, status));
  }
  if (method === "POST" && key === "ideas") {
    const body = await readJson(request);
    const linked = linkedWatch(body.date, body.watch);
    const idea = await addIdea(owner, {
      ...ideaFields(body),
      date: linked?.date ?? null,
      watch: linked?.watch ?? null,
    });
    return json({ idea }, 201);
  }
  if (method === "PATCH" && key === "ideas") {
    const body = await readJson(request);
    const idea = await updateIdea(owner, assertId(body.id), ideaFields(body));
    return json({ idea });
  }
  if (method === "DELETE" && key === "ideas") {
    await deleteIdea(owner, assertId(url.searchParams.get("id")));
    return json({ ok: true });
  }
  if (method === "POST" && key === "works") {
    const body = await readJson(request);
    const work = await addWork(owner, assertDate(body.date), assertWatch(body.watch), workFields(body));
    return json({ work }, 201);
  }
  if (method === "PATCH" && key === "works") {
    const body = await readJson(request);
    const work = await updateWork(owner, assertId(body.id), workFields(body));
    return json({ work });
  }
  if (method === "DELETE" && key === "works") {
    await deleteWork(owner, assertId(url.searchParams.get("id")));
    return json({ ok: true });
  }
  if (method === "POST" && key === "works/carry") {
    const body = await readJson(request);
    return json(await carryWork(owner, assertId(body.id)));
  }
  if (method === "GET" && key === "search") {
    const query = clip(url.searchParams.get("q") ?? "", 80, "Search");
    if (query.length < 2) return json({ works: [], ideas: [] });
    return json(await searchJournal(owner, query));
  }
  return json({ error: "Not found." }, 404);
}

function workFields(body: Record<string, unknown>) {
  const title = clip(body.title, LIMITS.title, "Job");
  if (!title) throw new HttpError(400, "Add a few words for the job first.");
  return {
    title,
    detail: clip(body.detail, LIMITS.detail, "Note"),
    system: systemOf(body.system),
    status: assertWorkStatus(body.status),
  };
}

function ideaFields(body: Record<string, unknown>) {
  const title = clip(body.title, LIMITS.title, "Idea");
  if (!title) throw new HttpError(400, "Add a few words for the idea first.");
  return {
    title,
    system: systemOf(body.system),
    symptom: clip(body.symptom, LIMITS.detail, "Symptom"),
    hypothesis: clip(body.hypothesis, LIMITS.detail, "Idea"),
    nextCheck: clip(body.nextCheck, LIMITS.detail, "Next check"),
    finding: clip(body.finding, LIMITS.detail, "Finding"),
    status: assertIdeaStatus(body.status ?? "open"),
  };
}

function linkedWatch(date: unknown, watch: unknown): { date: string; watch: ReturnType<typeof assertWatch> } | null {
  const hasDate = date != null && date !== "";
  const hasWatch = watch != null && watch !== "";
  if (!hasDate && !hasWatch) return null;
  if (!hasDate || !hasWatch) throw new HttpError(400, "A watch needs both a date and a watch.");
  return { date: assertDate(date), watch: assertWatch(watch) };
}

export function GET(request: Request, context: Context) {
  return handle("GET", request, context);
}

export function POST(request: Request, context: Context) {
  return handle("POST", request, context);
}

export function PATCH(request: Request, context: Context) {
  return handle("PATCH", request, context);
}

export function DELETE(request: Request, context: Context) {
  return handle("DELETE", request, context);
}
