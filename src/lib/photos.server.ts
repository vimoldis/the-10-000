import { editImage } from "@lovable.dev/ai-gateway";

import { apiError } from "./api-route";
import { editionPrompt, type PhotoKind } from "./edition-prompts";

const BUCKET = "edition-photos";
const LINK_SECONDS = 60 * 60 * 24;

type Row = { edition_id: string; kind: string; path: string; updated_at: string };

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

async function link(path: string): Promise<string> {
  const { data, error } = await (await admin()).storage.from(BUCKET).createSignedUrl(path, LINK_SECONDS);
  if (error || !data) throw error ?? new Error("No link for a stored photo");
  return data.signedUrl;
}

const toOverride = async (row: Row) => ({
  editionId: row.edition_id,
  kind: row.kind as PhotoKind,
  url: await link(row.path),
  updatedAt: new Date(row.updated_at).toISOString(),
});

/** The regenerated photos, each with a link the app can load for a day. The caller is already signed in. */
export async function listOverrides() {
  const { data, error } = await (await admin())
    .from("photo_overrides")
    .select("edition_id, kind, path, updated_at")
    .order("edition_id")
    .order("kind");
  if (error) throw error;
  return Promise.all(data.map(toOverride));
}

/** Makes one photo again from the owner's description and saves it over the previous one. Owner-checked by the caller. */
export async function regenerate(editionId: string, kind: PhotoKind) {
  const prompt = editionPrompt(editionId, kind);
  if (!prompt) throw apiError(404, "This edition has no description to make a photo from");
  const db = await admin();

  // Every photo is made from the edition's current main photo, so the pair stays the same shoe.
  const { data: current } = await db
    .from("photo_overrides")
    .select("path")
    .eq("edition_id", editionId)
    .eq("kind", "main")
    .maybeSingle();
  const reference = await db.storage.from(BUCKET).download(current?.path ?? `base/${editionId}-main.jpg`);
  if (reference.error || !reference.data) throw apiError(500, "The reference photo is missing");

  const result = await editImage({
    model: "openai/gpt-image-2.5-sunburst",
    image: new File([reference.data], "reference.jpg", { type: "image/jpeg" }),
    prompt,
    size: "1280x960",
    quality: "high",
    output_format: "jpeg",
    output_compression: 88,
  });
  const encoded = result.data?.[0]?.b64_json;
  if (!encoded) throw apiError(502, "The photo could not be made");
  const bytes = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));

  // A new file each time: an earlier photo is never overwritten, so it can be brought back.
  const path = `generated/${editionId}-${kind}-${Date.now()}.jpg`;
  const upload = await db.storage.from(BUCKET).upload(path, bytes, { contentType: "image/jpeg" });
  if (upload.error) throw upload.error;
  const { data: row, error } = await db
    .from("photo_overrides")
    .upsert({ edition_id: editionId, kind, path, updated_at: new Date().toISOString() })
    .select("edition_id, kind, path, updated_at")
    .single();
  if (error) throw error;
  return toOverride(row);
}
