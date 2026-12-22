// The words that turn one edition into a photo request. Every capital has one hero edition.
// The first five carry the owner's exact descriptions (EDITIONS). Every other hero edition is described by the same
// sentence pattern, filled in from its capital, pattern and material (describe), as the owner asked on 22 Dec 2026.
// An ID that is not a hero edition has no description and cannot be photographed.

import { HERO_CAPITALS, type HeroCapital } from "./hero-capitals";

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

// Seoul in every pattern: the owner's own words (22 Dec 2026) for the jade pattern printed on the white overlays.
// Each is #3127 with only that pattern changed, and has a main photo only; #3127 itself is the Topography one.
// Plain (#3157) has no words: its overlays carry no pattern at all.
const SEOUL_PATTERNS: Record<string, string | null> = {
  "3107": "thin parallel jade stripes",
  "3117": "small jade dots",
  "3137": "parallel jade wavy lines",
  "3147": "thin jade square grid lines",
  "3157": null,
  "3167": "jade paint-splatter dots of different sizes",
  "3177": "tiny jade vertical bars of different heights, like a city skyline",
  "3187": "a small jade-and-white checkerboard",
  "3197": "a smooth fade from white to jade across the overlays",
};

/** The Seoul pattern editions other than #3127, in pattern order. */
export const SEOUL_PATTERN_IDS: readonly string[] = Object.keys(SEOUL_PATTERNS).sort();

/** Whether this is one of the Seoul pattern editions, which are #3127 with another pattern and a main photo only. */
export function isPatternEdition(id: string): boolean {
  return Object.hasOwn(SEOUL_PATTERNS, id);
}

// Seoul's Topography in every material and colour placement: the owner's own words (22 Dec 2026) for the base.
// Each is #3127 with only the base material and the colour placement changed. Its three close-ups (22 Dec 2026)
// repeat #3127's close-ups in framing and labels, in the edition's own material and colour placement.
// "details" (colour on details): overlays and Swoosh in jade; otherwise (colour on body) they stay white.
const SEOUL_MATERIALS: Record<string, { base: string; details: boolean }> = {
  "3120": { base: "smooth white leather with a slight sheen", details: true },
  "3121": { base: "smooth jade green (#4FA38A) leather", details: false },
  "3122": { base: "soft matte off-white suede with a visible nap", details: true },
  "3123": { base: "soft matte jade green (#4FA38A) suede", details: false },
  "3124": { base: "off-white canvas with a visible weave", details: true },
  "3125": { base: "jade green (#4FA38A) canvas with a visible weave", details: false },
  "3126": { base: "white breathable mesh with fine holes", details: true },
  "3128": { base: "silver-grey reflective material with a subtle glossy sheen", details: true },
  "3129": { base: "jade-tinted reflective material with a subtle glossy sheen", details: false },
};

// What each close-up of a Seoul material edition keeps from #3127's close-up of the same kind.
const SEOUL_CLOSE_UPS: Record<Exclude<PhotoKind, "main">, string> = {
  "heel-tab": "the heel tab seen from the side-rear, embroidered with '서울', the whole word fully inside the heel tab, centred, every stitch visible",
  symbol: "the side of the heel with the embroidered magpie in black and white thread with a jade green wing and the embroidered '서울', thread texture visible, the whole embroidery inside the frame",
  "lace-tag": "the small metal lace tag between the laces, engraved with the word 'SEOUL' in capital letters, the whole word readable, no number on it",
};

/** Where #3127's own close-up of a kind is kept in storage, as the framing every Seoul material edition repeats. */
export function seoulCloseUpPath(kind: Exclude<PhotoKind, "main">): string {
  return `base/3127-${kind}.jpg`;
}

/** The Seoul Topography editions other than #3127, in material and colour-placement order. */
export const SEOUL_MATERIAL_IDS: readonly string[] = Object.keys(SEOUL_MATERIALS).sort();

/** Whether this is one of the Seoul material editions, which are #3127 with another base. */
export function isMaterialEdition(id: string): boolean {
  return Object.hasOwn(SEOUL_MATERIALS, id);
}

// Seoul in full (22 Dec 2026): every pattern in every material and colour placement, #3100 to #3199.
// The 81 editions that are neither a pattern edition (31C7) nor a Topography one (312D) have a main photo only.
// Each is the Topography edition of its own material and colour placement (312D) with only the pattern changed,
// so materials and colours stay exactly those of #3120 to #3129, and the pattern is the owner's wording for 31C7.

/** Whether this is one of those 81 Seoul editions. */
export function isComboEdition(id: string): boolean {
  return /^31\d\d$/.test(id) && id[2] !== "2" && id[3] !== "7";
}

/** The 81, in ID order. */
export const SEOUL_COMBO_IDS: readonly string[] = Array.from({ length: 100 }, (_, n) => `31${String(n).padStart(2, "0")}`).filter(isComboEdition);

/** The edition whose saved main photo a Seoul edition's main photo is made from, when that is not #3127's own file. */
export function seoulReferenceId(id: string): string | null {
  return isComboEdition(id) ? `312${id[3]}` : null;
}

// The pattern of a pattern edition as it is printed on jade overlays (colour on details): the same words in white.
function onJade(pattern: string): string {
  if (pattern.includes("fade")) return "a smooth fade from jade to white across the overlays";
  if (pattern.includes("checkerboard")) return pattern;
  return pattern.replaceAll("jade", "white");
}

/** Whether this edition is another Seoul edition with one thing changed: its main photo is made from that one's. */
export function isSeoulVariant(id: string): boolean {
  return isPatternEdition(id) || isMaterialEdition(id) || isComboEdition(id);
}

// The owner's own hero editions, by capital code.
const OWN_HEROES: Record<string, string> = { "31": "3127", "29": "2913", "00": "0040", "70": "7085", "82": "8268" };

/** A capital's hero edition: the owner's own for the first five, otherwise the code AB followed by B then A. */
export function heroIdOf(code: string): string {
  return OWN_HEROES[code] ?? `${code}${code[1]}${code[0]}`;
}

/** Every capital's hero edition, in region order (the first digit of the code). */
export const HERO_IDS: readonly string[] = HERO_CAPITALS.map((c) => heroIdOf(c.code));

const MATERIALS = [
  "smooth full-grain leather",
  "suede with a visible brushed nap",
  "canvas with a visible weave",
  "mesh, breathable engineered mesh with a visible knit",
  "reflective material that catches the studio light",
] as const;

// Each pattern as it is drawn on the overlays, in the colour given. Plain (5) has none.
const PLAIN = "with no print or pattern at all, clean like a classic Air Force 1";
const PATTERNS: readonly (((colour: string) => string) | null)[] = [
  (c) => `fine diagonal ${c} stripes`,
  (c) => `small ${c} dots`,
  (c) => `fine ${c} topographic contour lines`,
  (c) => `fine ${c} wave lines`,
  (c) => `a fine grid pattern of thin ${c} lines`,
  null,
  (c) => `a ${c} paint splatter pattern`,
  (c) => `a dense ${c} city-noise pattern of small blocks`,
  (c) => `a ${c} check pattern`,
  (c) => `a smooth gradient fade into ${c}`,
];

// A symbol the owner worded herself, by capital code. Brussels (22 Dec 2026): the Manneken Pis alone; she had the speech bubble removed.
// Amsterdam "XXX" and Abuja "City Gate" (22 Dec 2026) replaced canal houses and Zuma Rock.
const OWN_EMBROIDERY: Record<string, string> = {
  "11": "three white St Andrew's crosses stacked vertically on a narrow black vertical band, as on the Amsterdam flag, as a clean stitched embroidery, with no letters or words",
  "66": "the Abuja City Gate arch, embroidered in white thread, with no letters or words",
  "12": "the Manneken Pis, the small bronze-brown statue of a boy on a grey stone pedestal with a fine arc of blue water, with no speech bubble and no letters or words",
};

/** A plain name for an accent colour, so the request reads "deep blue (#1F3A68)". */
export function colourName(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const light = (max + min) / 2;
  const spread = max - min;
  const saturation = spread === 0 ? 0 : spread / (1 - Math.abs(2 * light - 1));
  if (saturation < 0.12) return light < 0.25 ? "black" : light > 0.8 ? "off-white" : "grey";
  let hue = max === r ? ((g - b) / spread) % 6 : max === g ? (b - r) / spread + 2 : (r - g) / spread + 4;
  hue = (hue * 60 + 360) % 360;
  const name =
    hue < 15 || hue >= 345
      ? "red"
      : hue < 40
        ? light < 0.4 ? "brown" : "orange"
        : hue < 65
          ? light < 0.4 ? "olive" : "yellow"
          : hue < 160
            ? "green"
            : hue < 195
              ? "teal"
              : hue < 255
                ? "blue"
                : hue < 290
                  ? "purple"
                  : "pink";
  return light < 0.33 ? `deep ${name}` : light > 0.7 ? `light ${name}` : name;
}

/** The description of a hero edition the owner did not word herself, in the pattern of the ones she did. */
function describe(capital: HeroCapital, id: string): Edition {
  const pattern = PATTERNS[Number(id[2])] ?? null;
  const colourway = Number(id[3]);
  const material = MATERIALS[Math.floor(colourway / 2)] ?? MATERIALS[0];
  const name = colourName(capital.accent);
  const colour = `${name} (${capital.accent})`;
  const accentBase = colourway % 2 === 1;
  const city = capital.name.toUpperCase();
  return {
    city,
    base: accentBase ? `${colour} ${material}` : `white ${material}`,
    over: pattern
      ? accentBase ? `white leather with ${pattern(name)}` : `${colour} leather with ${pattern("white")}`
      : `plain ${accentBase ? "white" : colour} leather ${PLAIN}`,
    heel: capital.heel,
    thread: name,
    tongue: capital.heel.toUpperCase() === city ? city : `${city} · ${capital.heel}`,
    emb:
      OWN_EMBROIDERY[capital.code] ??
      `the city's symbol, ${capital.symbol.toLowerCase()}, as a small picture in ${name} thread with a few natural colours, with no letters or words`,
  };
}

function editionOf(id: string): Edition | null {
  if (EDITIONS[id]) return EDITIONS[id];
  const capital = HERO_CAPITALS.find((c) => c.code === id.slice(0, 2));
  return capital && heroIdOf(capital.code) === id ? describe(capital, id) : null;
}

/** Whether this edition is in the owner's own five, which ship inside the app. */
export function isOwnHero(id: string): boolean {
  return Object.hasOwn(EDITIONS, id);
}

export function canRegenerateEdition(id: string): boolean {
  return editionOf(id) !== null || isSeoulVariant(id);
}

/** The photo request for one image of one edition, or null for an ID that is not a capital's hero edition. */
export function editionPrompt(id: string, kind: PhotoKind): string | null {
  if (isPatternEdition(id)) {
    const pattern = SEOUL_PATTERNS[id];
    if (kind !== "main") return null;
    return [
      "Edit the reference photo of this Nike Air Force 1 Low and keep everything in it exactly as it is:",
      "the jade green (#4FA38A) mesh base panels, the white leather overlays, the heel tab embroidered with '서울', the magpie embroidery, the metal lace tag engraved 'SEOUL',",
      `the ${GROUND}, the same camera angle, framing and lighting.`,
      pattern
        ? `Change only the jade green pattern printed on the white leather overlays (toe cap, eyestay and heel counter): in place of the topographic contour lines, the overlays carry ${pattern}.`
        : `Change only the white leather overlays (toe cap, eyestay and heel counter): remove the jade topographic contour lines completely, so the overlays are plain white leather ${PLAIN}.`,
      `Sharp focus, high detail, 4:3. ${NEGATIVE}`,
    ].join(" ");
  }
  const variant = SEOUL_MATERIALS[id];
  if (variant) {
    const placement = variant.details
      ? "The overlays (toe cap, eyestay and heel counter) and the Swoosh are jade green (#4FA38A) leather, and the topographic contour lines printed on the overlays are fine white lines."
      : "The overlays (toe cap, eyestay and heel counter) and the Swoosh stay white leather, with the same jade green (#4FA38A) topographic contour lines on the overlays.";
    if (kind !== "main") {
      return [
        "Edit the first reference photo, a macro close-up of a Nike Air Force 1 Low, and keep it exactly as it is:",
        `the same framing, crop, camera angle, scale and light, the ${GROUND}, and ${SEOUL_CLOSE_UPS[kind]}.`,
        "The second reference photo is the whole shoe of this edition. Change only the materials and colours in the close-up so that it shows that exact shoe:",
        `every part takes the material, colour and pattern it has in the second photo. The base panels are ${variant.base}, with that material's texture clearly visible.`,
        placement,
        `Sharp focus, high detail, visible stitching, 4:3. ${NEGATIVE}`,
      ].join(" ");
    }
    return [
      "Edit the reference photo of this Nike Air Force 1 Low and keep everything in it exactly as it is:",
      "the same shoe, the same side angle, framing and scale, the same light, the heel tab embroidered with '서울', the embroidered magpie on the lateral heel side, the metal lace tag engraved 'SEOUL',",
      "the same topographic contour-line pattern printed on the overlays (toe cap, eyestay and heel counter),",
      `the ${GROUND}.`,
      `Change only the base material and the colour placement. The base panels (toe box, side panels and collar) are ${variant.base}, with that material's texture clearly visible.`,
      placement,
      `Sharp focus, high detail, 4:3. ${NEGATIVE}`,
    ].join(" ");
  }
  if (isComboEdition(id)) {
    const from = SEOUL_MATERIALS[`312${id[3]}`];
    const words = SEOUL_PATTERNS[`31${id[2]}7`];
    if (kind !== "main" || !from || words === undefined) return null;
    const overlays = from.details ? "jade green (#4FA38A) leather" : "white leather";
    const lines = from.details ? "white" : "jade green";
    return [
      "Edit the reference photo of this Nike Air Force 1 Low and keep everything in it exactly as it is:",
      "the same shoe, the same side angle, framing and scale, the same light,",
      `every material and colour: the base panels in ${from.base}, the ${overlays} overlays and Swoosh,`,
      "the heel tab embroidered with '서울', the embroidered magpie on the lateral heel side, the metal lace tag engraved 'SEOUL',",
      `the ${GROUND}.`,
      words
        ? `Change only the pattern printed on the overlays (toe cap, eyestay and heel counter): in place of the ${lines} topographic contour lines, the overlays carry ${from.details ? onJade(words) : words}. No topographic contour lines remain.`
        : `Change only the overlays (toe cap, eyestay and heel counter): remove the ${lines} topographic contour lines completely, so the overlays are plain ${overlays} ${PLAIN}.`,
      `Sharp focus, high detail, 4:3. ${NEGATIVE}`,
    ].join(" ");
  }
  const e = editionOf(id);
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

/** The request that changes one thing in a photo that already exists and keeps the rest of it as it is. */
export function changePrompt(change: string, withSecond = false): string {
  return [
    withSecond
      ? "Edit the first reference photo of this Nike Air Force 1 Low and keep everything in it exactly as it is (the second reference photo only shows a detail named below and is never copied as a whole):"
      : "Edit the reference photo of this Nike Air Force 1 Low and keep everything in it exactly as it is:",
    "the shoe's shape, materials, colours and stitching, every text and embroidery that is not named below,",
    `the ${GROUND}, the same camera angle, framing and lighting.`,
    `Change only this: ${change}`,
    `Sharp focus, high detail, 4:3. ${NEGATIVE}`,
  ].join(" ");
}
