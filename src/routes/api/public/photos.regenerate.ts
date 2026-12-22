import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";
import { EditionId, PhotoKind, PhotoOverride } from "@/lib/api-schemas/photos";
import { requireOwner } from "@/lib/owner.server";
import { regenerate } from "@/lib/photos.server";

export const Route = createFileRoute("/api/public/photos/regenerate")({
  server: {
    handlers: apiHandlers(
      // Owner only: makes one photo again. The owner check runs here, before anything is spent.
      apiPost({
        name: "regeneratePhoto",
        input: z.object({ editionId: EditionId, kind: PhotoKind }),
        output: PhotoOverride,
        handler: async ({ input, request }) => {
          await requireOwner(request);
          return regenerate(input.editionId, input.kind);
        },
      }),
    ),
  },
});
