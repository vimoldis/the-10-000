import { createClient } from "@supabase/supabase-js";

import { apiError } from "./api-route";
import { isOwnerEmail } from "./owner";

export type Caller = { email: string | null; isOwner: boolean };

/** Who is calling, from the token the auth server vouches for. The owner is a Google sign-in with the owner's email. */
export async function callerOf(request: Request): Promise<Caller> {
  const token = (request.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!token || !url || !key) return { email: null, isOwner: false };
  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return { email: null, isOwner: false };
  const user = data.user;
  const email = user.email ?? null;
  // Only an email Google confirmed counts: the address alone is not proof of who signed in.
  const viaGoogle = user.app_metadata["provider"] === "google" && Boolean(user.email_confirmed_at);
  return { email, isOwner: viaGoogle && isOwnerEmail(email) };
}

/** Stops everyone but the owner. Every owner-only operation calls this before any work. */
export async function requireOwner(request: Request): Promise<void> {
  const caller = await callerOf(request);
  if (!caller.isOwner) throw apiError(403, "Only the owner can do this");
}
