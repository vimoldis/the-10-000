// The owner's exact description of each released edition, and the words that turn one into a photo request.
// Never invent a description: an edition without an entry here cannot be regenerated.

export type PhotoKind = "main" | "heel-tab" | "symbol" | "lace-tag";

type Edition = { city: string; base: string; over: string; heel: string; thread: string; tongue: string; emb: string };

const EDITIONS: Record<string, Edition> = {
  "3127": {
    city: "SEOUL",
    base: "jade green (#4FA38A) mesh, breathable engineered mesh with a visible knit",
    over: "white leather with fine jade green topographic contour lines",
    heel: "서울",
    thread: "jade green",
    tongue: "SEOUL · 서울",
    emb: "a magpie in black and white thread with a jade green wing",
  },
  "2913": {
    city: "KYIV",
    base: "sunflower yellow (#F5C518) suede with a visible brushed nap",
    over: "white leather with small sunflower yellow dots",
    heel: "Київ",
    thread: "sunflower yellow",
    tongue: "KYIV · Київ",
    emb: "a chestnut leaf in yellow and green thread",
  },
  "0040": {
    city: "STOCKHOLM",
    base: "white smooth full-grain leather",
    over: "deep blue (#1F3A68) leather with a fine grid pattern of thin white lines",
    heel: "Stockholm",
    thread: "deep blue",
    tongue: "STOCKHOLM",
    emb: "three crowns in gold and deep blue thread",
  },
  "7085": {
    city: "NAIROBI",
    base: "red (#E63946) canvas with a visible weave",
    over: "white leather with a red check pattern",
    heel: "Nairobi",
    thread: "red",
    tongue: "NAIROBI",
    emb: "a colourful matatu bus in red, yellow and black thread, with no letters or words on the bus",
  },
  "8268": {
    city: "MEXICO CITY",
    base: "white reflective material that catches the studio light",
    over: "hot pink (#E4007C) with a paint splatter pattern",
    heel: "Ciudad de México",
    thread: "hot pink",
    tongue: "CDMX · CIUDAD DE MÉXICO",
    emb: "a pink axolotl with turquoise details",
  },
};

const NEGATIVE =
  "No adidas elements, no three stripes, no trefoil, no shell toe, no people, no hands, no extra shoes, no extra logos, no flags, no numbers, no warped shape, no misspelled text.";
const GROUND = "plain ivory studio background (#F6F1E7), soft shadow";

export function canRegenerateEdition(id: string): boolean {
  return Object.hasOwn(EDITIONS, id);
}

/** The photo request for one image of one edition, or null for an edition the owner has not described. */
export function editionPrompt(id: string, kind: PhotoKind): string | null {
  const e = EDITIONS[id];
  if (!e) return null;
  if (kind === "main") {
    return [
      `Studio product photo of one Nike Air Force 1 Low sneaker, side view, toe pointing left, on a ${GROUND}.`,
      "Keep the reference image's camera angle, framing, lighting and level of detail; the colours, materials and texts are the ones described here.",
      "Real leather and stitching, perforated toe box, thick white cupsole with 'AIR' on the midsole, one Nike Swoosh on the side.",
      `Base panels: ${e.base}. Overlays on toe cap, eyestay and heel counter: ${e.over}.`,
      `Heel tab embroidered with the text '${e.heel}' in ${e.thread} thread; the whole word fits fully inside the heel tab, centred, small enough to leave a clear margin on both sides, never touching or running past the edge.`,
      `Tongue label: '${e.tongue}'. Fine embroidery on the lateral heel panel: ${e.emb}, thread texture visible.`,
      `Small metal lace tag on the laces engraved with the word '${e.city}' in capital letters, no number on it.`,
      `Sharp focus, high detail, realistic lighting, 4:3. ${NEGATIVE}`,
    ].join(" ");
  }
  const same = `Macro studio photo, a detail of the exact same shoe as the reference image: same colours, materials and pattern (base: ${e.base}; overlays: ${e.over}). ${GROUND[0]?.toUpperCase()}${GROUND.slice(1)}. Sharp focus, high detail, visible stitching, 4:3. ${NEGATIVE}`;
  if (kind === "heel-tab") {
    return `Close-up of the heel tab of the Nike Air Force 1 Low, seen from the side-rear, embroidered with the text '${e.heel}' in ${e.thread} thread, every stitch visible. The whole word fits fully inside the heel tab, centred, with a clear margin on both sides, never running past the edge, and the whole heel tab is inside the frame. ${same}`;
  }
  if (kind === "symbol") {
    return `Close-up of the lateral heel panel of the Nike Air Force 1 Low with fine embroidery: ${e.emb}, thread texture visible, the whole embroidery inside the frame. ${same}`;
  }
  return `Close-up of the small metal lace tag on the laces of the Nike Air Force 1 Low, engraved with the word '${e.city}' in capital letters, the whole word readable, no number on it. ${same}`;
}
