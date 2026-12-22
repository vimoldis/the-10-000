<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
- Shoe photos are bundled files in `expo/assets/editions`, registered in `expo/lib/photos.ts` and shown only through `expo/components/ShoePhoto.tsx`; an edition without an entry there renders "Coming soon". A row in `photo_overrides` (file in the private `edition-photos` bucket) replaces a bundled photo. Why: a fixed set that still works offline, with regenerated photos layered on top.
- Sign-in is Google only through Lovable Cloud; `expo/app/_layout.tsx` guards every screen with `Stack.Protected` and `expo/app/sign-in.tsx` is the only signed-out screen. Why: the owner wants sign-in first, with no email/password.
- The phone reads and writes account data only through operations in `src/routes/api/public/` (generated client `expo/lib/api.gen.ts`), held in `expo/lib/account.ts`. Why: installed builds depend on that contract.
- Owner-only work calls `requireOwner` from `src/lib/owner.server.ts` first; the owner's email is the constant in `src/lib/owner.ts`. Why: the check must hold on the server, and the app's flag only shows or hides the button.
- Photo requests come only from the owner's descriptions in `src/lib/edition-prompts.ts`. Why: she forbade invented descriptions.
