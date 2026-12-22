import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { EditionId, PhotoOverride } from "@/lib/api-schemas/photos";
import { callerOf } from "@/lib/owner.server";
import { listOverrides } from "@/lib/photos.server";

export const Route = createFileRoute("/api/public/me")({
  server: {
    handlers: apiHandlers(
      // Everything the app needs right after sign-in, in one call.
      apiGet({
        name: "getMe",
        output: z.object({
          email: z.string().nullable(),
          // Decided here from the verified Google account; the app only uses it to show the button.
          canRegenerate: z.boolean(),
          myPair: EditionId.nullable(),
          photos: z.array(PhotoOverride),
        }),
        handler: async ({ supabase, userId, request }) => {
          const [caller, pair, photos] = await Promise.all([
            callerOf(request),
            supabase.from("my_pairs").select("pair_id").eq("user_id", userId).maybeSingle(),
            listOverrides(),
          ]);
          if (pair.error) throw pair.error;
          return { email: caller.email, canRegenerate: caller.isOwner, myPair: pair.data?.pair_id ?? null, photos };
        },
      }),
    ),
  },
});
