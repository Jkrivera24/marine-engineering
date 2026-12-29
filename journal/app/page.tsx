import { headers } from "next/headers";
import JournalApp from "../components/journal-app";
import { getIdentity } from "../cursor/identity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function Page() {
  const identity = await getIdentity(await headers());
  if (identity.verified) {
    const name = identity.name.trim() || "Engineer";
    return <JournalApp initialName={name} signedIn />;
  }
  // A public link has no sign-in. The journal still opens, kept for this browser.
  if (identity.reason === "missing_header") {
    return <JournalApp initialName="This browser" signedIn />;
  }
  return <JournalApp initialName="" signedIn={false} />;
}
