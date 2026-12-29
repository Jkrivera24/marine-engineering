import "server-only";
import { getIdentity } from "../cursor/identity";
import { json } from "./http";
import { dataOwner } from "./owner";

const COOKIE = "journal_visitor";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type Caller = {
  owner: string;
  name: string;
  setCookie?: string;
};

function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get("cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const trimmed = part.trim();
    const split = trimmed.indexOf("=");
    if (split <= 0) continue;
    if (trimmed.slice(0, split) !== name) continue;
    try {
      return decodeURIComponent(trimmed.slice(split + 1));
    } catch {
      return null;
    }
  }
  return null;
}

function cookieHeader(id: string, request: Request): string {
  const forwarded = request.headers.get("x-forwarded-proto");
  const secure = forwarded === "https" || new URL(request.url).protocol === "https:";
  const parts = [`${COOKIE}=${id}`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=31536000"];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

/** Signed-in viewers keep their own journal. A public visit with no sign-in gets a journal for this browser. */
export async function resolveCaller(request: Request): Promise<Caller | Response> {
  const identity = await getIdentity(request);
  if (identity.verified) {
    return {
      owner: dataOwner(identity),
      name: identity.name.trim() || "Engineer",
    };
  }
  if (identity.reason !== "missing_header") {
    return json({ error: "Sign in to open this journal." }, 401);
  }
  const existing = readCookie(request, COOKIE);
  const id = existing && UUID.test(existing) ? existing.toLowerCase() : crypto.randomUUID();
  return {
    owner: `public:${id}`,
    name: "This browser",
    setCookie: existing && UUID.test(existing) ? undefined : cookieHeader(id, request),
  };
}

export function withCookie(response: Response, cookie: string | undefined): Response {
  if (!cookie) return response;
  const headers = new Headers(response.headers);
  headers.append("set-cookie", cookie);
  return new Response(response.body, { status: response.status, headers });
}
