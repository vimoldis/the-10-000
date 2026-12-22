import { z } from "zod/v4";

export const PhotoKind = z.enum(["main", "heel-tab", "symbol", "lace-tag"]);
export const EditionId = z.string().regex(/^\d{4}$/);

/** A regenerated photo that replaces the one built into the app. */
export const PhotoOverride = z.object({
  editionId: EditionId,
  kind: PhotoKind,
  url: z.string(),
  updatedAt: z.iso.datetime({ offset: true }),
});
