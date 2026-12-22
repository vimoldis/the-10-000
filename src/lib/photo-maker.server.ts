import { editImage } from "@lovable.dev/ai-gateway";

import { changePrompt, editionPrompt, isMaterialEdition, isOwnHero, isSeoulVariant, seoulCloseUpPath, seoulReferenceId, type PhotoKind } from "./edition-prompts";

// Makes and stores the editions' photos. Nothing here runs for a visitor: only the owner's Regenerate and the
// one-off script that filled the set (scripts/generate-hero-photos.ts) call makePhoto.

export const BUCKET = "edition-photos";

export type PhotoRow = { edition_id: string; kind: string; path: string; updated_at: string };

/** Why a photo could not be made; `status` is what a route answers with. */
export class PhotoError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

/** The stored photos, or those of one edition. */
export async function storedPhotos(editionId?: string): Promise<PhotoRow[]> {
  const query = (await admin()).from("photo_overrides").select("edition_id, kind, path, updated_at");
  const { data, error } = await (editionId ? query.eq("edition_id", editionId) : query).order("edition_id").order("kind");
  if (error) throw error;
  return data;
}

/**
 * Makes one photo of one hero edition and saves it at once: the file to storage, then its row.
 * Every photo is made from a reference so the set stays one shoe seen one way: a close-up from the edition's
 * own main photo, a first main photo from one of the owner's five with the same base (white or accent).
 * With `change`, the photo that is already saved is edited instead: only what `change` names differs.
 * Each call is one paid request: the callers decide whether a photo is needed, this never checks.
 */
export async function makePhoto(editionId: string, kind: PhotoKind, change?: string): Promise<PhotoRow> {
  const prompt = change ? changePrompt(change) : editionPrompt(editionId, kind);
  if (!prompt) throw new PhotoError(404, "This edition has no description to make a photo from");
  const db = await admin();

  const { data: current } = await db
    .from("photo_overrides")
    .select("path")
    .eq("edition_id", editionId)
    .eq("kind", "main")
    .maybeSingle();
  const builtIn = isOwnHero(editionId) ? `base/${editionId}-main.jpg` : null;
  if (kind !== "main" && !current && !builtIn) throw new PhotoError(409, "The main photo comes first");
  const style = Number(editionId[3]) % 2 === 1 ? "base/3127-main.jpg" : "base/0040-main.jpg";
  // A Seoul pattern or material edition's main photo is always made from #3127 itself, so only that one thing differs.
  let from = isSeoulVariant(editionId) && kind === "main" ? "base/3127-main.jpg" : (current?.path ?? builtIn ?? style);
  // Any other Seoul edition is made from the Topography edition of its own material and colour placement.
  const referenceId = kind === "main" ? seoulReferenceId(editionId) : null;
  if (referenceId) {
    const saved = (await storedPhotos(referenceId)).find((row) => row.kind === "main");
    if (!saved) throw new PhotoError(409, "The Topography edition in this material comes first");
    from = saved.path;
  }
  // A Seoul material edition's close-up repeats #3127's close-up (first) in the materials of its own main photo (second).
  const framing = kind !== "main" && !change && isMaterialEdition(editionId) ? seoulCloseUpPath(kind) : null;
  if (change) {
    const saved = (await storedPhotos(editionId)).find((row) => row.kind === kind);
    if (!saved) throw new PhotoError(409, "There is no saved photo to change");
    from = saved.path;
  }
  const reference = await db.storage.from(BUCKET).download(from);
  if (reference.error || !reference.data) throw new PhotoError(500, "The reference photo is missing");
  const own = new File([reference.data], "reference.jpg", { type: "image/jpeg" });
  let images: File | File[] = own;
  if (framing) {
    const first = await db.storage.from(BUCKET).download(framing);
    if (first.error || !first.data) throw new PhotoError(500, "The reference close-up is missing");
    images = [new File([first.data], "close-up.jpg", { type: "image/jpeg" }), own];
  }

  const result = await editImage({
    model: "openai/gpt-image-2.5-sunburst",
    image: images,
    prompt,
    size: "1280x960",
    quality: "high",
    output_format: "jpeg",
    output_compression: 88,
  });
  const encoded = result.data?.[0]?.b64_json;
  if (!encoded) throw new PhotoError(502, "The photo could not be made");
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
  return row;
}
