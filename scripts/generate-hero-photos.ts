// One-off, run by hand from the project root: `bun scripts/generate-hero-photos.ts [region…]`.
// Fills the fixed photo set: for every capital's hero edition, the main photo and then its three close-ups,
// region by region. Each photo is saved the moment it is made, and a photo that is already saved is skipped,
// so a run that stops can simply be started again. The app never runs this.

import { HERO_IDS, isOwnHero, type PhotoKind } from "../src/lib/edition-prompts";
import { makePhoto, storedPhotos } from "../src/lib/photo-maker.server";

const CLOSE_UPS: PhotoKind[] = ["heel-tab", "symbol", "lace-tag"];
const AT_ONCE = 4;
const regions = process.argv.slice(2);

const have = new Set((await storedPhotos()).map((row) => `${row.edition_id}/${row.kind}`));
// The owner's five ship inside the app and stay as they are.
const todo = HERO_IDS.filter((id) => !isOwnHero(id) && (regions.length === 0 || regions.includes(id[0]!)));

async function one(id: string, kind: PhotoKind): Promise<boolean> {
  if (have.has(`${id}/${kind}`)) return true;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      await makePhoto(id, kind);
      have.add(`${id}/${kind}`);
      console.log(`saved ${id} ${kind}`);
      return true;
    } catch (error) {
      console.log(`failed ${id} ${kind} (attempt ${attempt}): ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  return false;
}

let next = 0;
async function worker() {
  while (next < todo.length) {
    const id = todo[next++]!;
    if (await one(id, "main")) await Promise.all(CLOSE_UPS.map((kind) => one(id, kind)));
  }
}
await Promise.all(Array.from({ length: AT_ONCE }, worker));

const full = todo.filter((id) => ["main", ...CLOSE_UPS].every((kind) => have.has(`${id}/${kind}`))).length;
console.log(`done: ${full} of ${todo.length} editions have all four photos`);
