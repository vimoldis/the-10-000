// One-off, run by hand from the project root: `bun scripts/generate-hero-photos.ts --max <photos> [seoul] [region…]`.
// Fills the fixed photo set, in this order: the Seoul pattern editions' main photos, the Seoul material editions (main photo,
// then its three close-ups), the other 81 Seoul editions' main photos, then the hero editions that
// are missing close-ups, then every other capital's hero edition (main photo, then its three close-ups) region by region.
// It can only spend what --max allows, and it guards the spend three ways:
// - a photo that is already saved is never made again: storage is asked again right before each request;
// - a failed request is tried again at most once;
// - a refusal for payment reasons stops the whole run at once, with no further requests.
// An edition is only started when the allowance covers all of its missing photos, so no set is left half-made.
// The app never runs this.

import { HERO_IDS, isOwnHero, SEOUL_COMBO_IDS, SEOUL_MATERIAL_IDS, SEOUL_PATTERN_IDS, type PhotoKind } from "../src/lib/edition-prompts";
import { makePhoto, storedPhotos } from "../src/lib/photo-maker.server";

const KINDS: PhotoKind[] = ["main", "heel-tab", "symbol", "lace-tag"];
const AT_ONCE = 4;

const args = process.argv.slice(2);
const maxAt = args.indexOf("--max");
let allowance = maxAt >= 0 ? Number(args[maxAt + 1]) : NaN;
if (!Number.isInteger(allowance) || allowance < 0) throw new Error("Say how many photos may be made: --max <number>");
const scope = args.filter((_, i) => i !== maxAt && i !== maxAt + 1);
const wants = (part: string) => scope.length === 0 || scope.includes(part);

const have = new Set((await storedPhotos()).map((row) => `${row.edition_id}/${row.kind}`));
const missing = (id: string, kinds: PhotoKind[]) => kinds.filter((kind) => !have.has(`${id}/${kind}`));

// The owner's five ship inside the app and stay as they are.
const heroes = HERO_IDS.filter((id) => !isOwnHero(id) && wants(id[0]!));
const started = heroes.filter((id) => have.has(`${id}/main`));
const jobs: { id: string; kinds: PhotoKind[] }[] = [
  ...(wants("seoul") ? SEOUL_PATTERN_IDS.map((id) => ({ id, kinds: ["main"] as PhotoKind[] })) : []),
  ...(wants("seoul") ? SEOUL_MATERIAL_IDS.map((id) => ({ id, kinds: KINDS })) : []),
  ...(wants("seoul") ? SEOUL_COMBO_IDS.map((id) => ({ id, kinds: ["main"] as PhotoKind[] })) : []),
  ...[...started, ...heroes.filter((id) => !started.includes(id))].map((id) => ({ id, kinds: KINDS })),
].filter((job) => missing(job.id, job.kinds).length > 0);

let stopped: string | null = null;
let made = 0;

async function one(id: string, kind: PhotoKind): Promise<boolean> {
  for (let attempt = 1; attempt <= 2 && !stopped; attempt++) {
    // Asked again each time: whatever was saved meanwhile, by this run or another, is not made twice.
    if ((await storedPhotos(id)).some((row) => row.kind === kind)) return true;
    // The first attempt was set aside when the edition was started; a second one needs room of its own.
    if (attempt === 2 && allowance-- <= 0) return false;
    try {
      await makePhoto(id, kind);
      made++;
      have.add(`${id}/${kind}`);
      console.log(`saved ${id} ${kind}`);
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.log(`failed ${id} ${kind} (attempt ${attempt}): ${message}`);
      if (/payment|credit|402/i.test(message)) stopped = "the request was refused for payment reasons";
    }
  }
  return false;
}

let next = 0;
async function worker() {
  while (next < jobs.length && !stopped) {
    const job = jobs[next]!;
    const todo = missing(job.id, job.kinds);
    if (todo.length > allowance) {
      stopped = "the allowance is used up";
      return;
    }
    next++;
    allowance -= todo.length;
    if (todo.includes("main") && !(await one(job.id, "main"))) continue;
    await Promise.all(todo.filter((kind) => kind !== "main").map((kind) => one(job.id, kind)));
  }
}
await Promise.all(Array.from({ length: AT_ONCE }, worker));

const seoul = SEOUL_PATTERN_IDS.filter((id) => have.has(`${id}/main`)).length;
const materials = SEOUL_MATERIAL_IDS.filter((id) => have.has(`${id}/main`)).length;
const closeUps = SEOUL_MATERIAL_IDS.flatMap((id) => KINDS.slice(1).filter((kind) => have.has(`${id}/${kind}`))).length;
const skipped = jobs.flatMap((job) => missing(job.id, job.kinds).map((kind) => `${job.id} ${kind}`));
if (skipped.length) console.log(`not made: ${skipped.join(", ")}`);
const full = HERO_IDS.filter((id) => !isOwnHero(id) && missing(id, KINDS).length === 0).length;
console.log(`done${stopped ? ` (stopped: ${stopped})` : ""}: made ${made}; Seoul patterns ${seoul} of ${SEOUL_PATTERN_IDS.length}; Seoul materials ${materials} of ${SEOUL_MATERIAL_IDS.length}, their close-ups ${closeUps} of ${SEOUL_MATERIAL_IDS.length * 3}; other Seoul editions ${SEOUL_COMBO_IDS.filter((id) => have.has(`${id}/main`)).length} of ${SEOUL_COMBO_IDS.length}; new hero sets ${full} of ${HERO_IDS.length - 5}`);
