import { apiError } from "./api-route";
import type { PhotoKind } from "./edition-prompts";
import { admin, BUCKET, makePhoto, PhotoError, type PhotoRow, storedPhotos } from "./photo-maker.server";

// A week: the app asks again each time it opens, so a link never runs out under someone.
const LINK_SECONDS = 60 * 60 * 24 * 7;

const toPhoto = (row: PhotoRow, url: string) => ({
  editionId: row.edition_id,
  kind: row.kind as PhotoKind,
  url,
  updatedAt: new Date(row.updated_at).toISOString(),
});

/** Every stored photo with a link the app can load. Reading only: this never makes a photo. */
export async function listPhotos() {
  const rows = await storedPhotos();
  if (!rows.length) return [];
  const { data, error } = await (await admin()).storage.from(BUCKET).createSignedUrls(
    rows.map((row) => row.path),
    LINK_SECONDS,
  );
  if (error) throw error;
  const links = new Map(data.map((link) => [link.path, link.signedUrl]));
  return rows.flatMap((row) => {
    const url = links.get(row.path);
    return url ? [toPhoto(row, url)] : [];
  });
}

/** The stored photos as the signed-in app first read them (kept for installed builds). */
export const listOverrides = listPhotos;

/** Makes one photo again and saves it over the previous one. Owner-checked by the caller. */
export async function regenerate(editionId: string, kind: PhotoKind) {
  try {
    const row = await makePhoto(editionId, kind);
    const { data, error } = await (await admin()).storage.from(BUCKET).createSignedUrl(row.path, LINK_SECONDS);
    if (error || !data) throw error ?? new Error("No link for a stored photo");
    return toPhoto(row, data.signedUrl);
  } catch (error) {
    if (error instanceof PhotoError) throw apiError(error.status, error.message);
    throw error;
  }
}
