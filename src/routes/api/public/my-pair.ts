import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPut } from "@/lib/api-route";
import { EditionId } from "@/lib/api-schemas/photos";

export const Route = createFileRoute("/api/public/my-pair")({
  server: {
    handlers: apiHandlers(
      // Saves the picked pair on the signed-in person's account; null clears it.
      apiPut({
        name: "setMyPair",
        input: z.object({ pairId: EditionId.nullable() }),
        output: z.object({ myPair: EditionId.nullable() }),
        handler: async ({ input, supabase, userId }) => {
          if (input.pairId === null) {
            const { error } = await supabase.from("my_pairs").delete().eq("user_id", userId);
            if (error) throw error;
            return { myPair: null };
          }
          const { data, error } = await supabase
            .from("my_pairs")
            .upsert({ user_id: userId, pair_id: input.pairId, updated_at: new Date().toISOString() })
            .select("pair_id")
            .single();
          if (error) throw error;
          return { myPair: data.pair_id };
        },
      }),
    ),
  },
});
