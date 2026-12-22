import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/account")({
  server: {
    handlers: apiHandlers(
      // Removes the signed-in person's own account and their saved pair.
      apiDelete({
        name: "deleteAccount",
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ supabase, userId }) => {
          const { error } = await supabase.from("my_pairs").delete().eq("user_id", userId);
          if (error) throw error;
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const removed = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (removed.error) throw removed.error;
          return { deleted: true };
        },
      }),
    ),
  },
});
