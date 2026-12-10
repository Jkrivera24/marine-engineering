import "server-only";
import type { VerifiedIdentity } from "../cursor/identity";

/** Preview hosts share the production database, so their rows stay on their own key. */
export function dataOwner(identity: VerifiedIdentity): string {
  if (identity.stage === "preview") return `preview:${identity.sub}`;
  return identity.sub;
}
