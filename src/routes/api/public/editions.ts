import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { PhotoOverride } from "@/lib/api-schemas/photos";
import { listPhotos } from "@/lib/photos.server";

export const Route = createFileRoute("/api/public/editions")({
  server: {
    handlers: apiHandlers(
      // Open to everyone, signed in or not: the stored photos of the editions, read from storage.
      // It only lists what is saved. No photo is ever made here, so browsing spends nothing.
      apiGet({
        name: "getEditionPhotos",
        public: true,
        output: z.object({ photos: z.array(PhotoOverride) }),
        handler: async () => ({ photos: await listPhotos() }),
      }),
    ),
  },
});
