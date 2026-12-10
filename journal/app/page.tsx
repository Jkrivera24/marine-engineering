import { headers } from "next/headers";
import JournalApp from "../components/journal-app";
import { getIdentity } from "../cursor/identity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function Page() {
  const identity = await getIdentity(await headers());
  const signedIn = identity.verified;
  const name = identity.verified ? identity.name.trim() || "Engineer" : "";
  return <JournalApp initialName={name} signedIn={signedIn} />;
}
