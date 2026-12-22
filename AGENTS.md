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
- Shoe photos: the owner's first five hero editions are bundled files in `expo/assets/editions`; every other photo is a row in `photo_overrides` (file in the private `edition-photos` bucket) that the public, read-only `getEditionPhotos` operation lists with signed links. `expo/lib/photos.ts` holds both and `expo/components/ShoePhoto.tsx` is the only place a photo is shown; a photo that is not made renders nothing, never an empty box: a capital's chooser (`expo/app/capital/[code].tsx`) shows `closestEdition` from `expo/lib/shoe.ts` instead. Why: viewing must never generate an image or need an account.
- Browsing needs no account: no screen in `expo/app/_layout.tsx` is guarded except `sign-in`, which is reached from the profile icon or "Pick this pair". Sign-in is Google only through Lovable Cloud and is needed only for My pair and the owner's Regenerate. Why: the owner wants anyone to browse, with no email/password.
- The phone reads and writes account data only through operations in `src/routes/api/public/` (generated client `expo/lib/api.gen.ts`), held in `expo/lib/account.ts`. Why: installed builds depend on that contract.
- Owner-only work calls `requireOwner` from `src/lib/owner.server.ts` first; the owner's email is the constant in `src/lib/owner.ts`. Why: the check must hold on the server, and the app's flag only shows or hides the button.
- Photo requests come only from `src/lib/edition-prompts.ts`: the owner's exact descriptions for her five, and for every other capital's hero edition (`heroIdOf`: AB + B + A) the same sentence pattern filled from `src/lib/hero-capitals.ts`, a copy of `expo/lib/capitals.ts` that `expo/lib/shoe.test.ts` keeps in step. Photos are made only by `makePhoto` in `src/lib/photo-maker.server.ts`, which with a `change` text edits the saved photo in place; it is called by the owner-only Regenerate and by `scripts/generate-hero-photos.ts` (run by hand with `--max <photos>`; re-checks storage before each photo, retries a failure once, stops on a payment refusal). Seoul has all 100 editions (#3100–#3199), in her words: nine other patterns (31C7, main photo made from #3127) in `SEOUL_PATTERNS`, Topography in the other materials and colour placements (312D, from #3127) in `SEOUL_MATERIALS`, and the other 81 (`isComboEdition`, main photo made from the saved 312D main with only the pattern changed); only the nine 312D editions have close-ups of their own, made from #3127's close-up (`base/3127-<kind>.jpg`, framing) plus their own main photo (materials). A passport shows its own edition's main photo; in Details an edition's own close-ups, or the capital's hero edition's when it has none; non-hero editions never join the slider or lists of hero editions. Every chooser button is always tappable; a combination without a photo shows `closestEdition`. Why: she forbade invented descriptions and visitor-triggered generation.
- The app starts on the opening page `expo/app/welcome.tsx`: home (`expo/app/(tabs)/index.tsx`) redirects there until `hasEntered()` in `expo/lib/home-slide.ts` is true, which `showHomeEdition()` (the page's button and the logo) sets. Why: "/" stays the editions home, so the logo and every existing link keep working.
