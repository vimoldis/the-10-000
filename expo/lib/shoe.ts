// The 10,000: every rule that turns a 4-digit ID "ABCD" into one shoe. AB = capital, C = pattern, D = colourway.

import { CAPITALS, type Capital, REGIONS } from "./capitals";

export { CAPITALS, type Capital, LOCAL_NAME_NOTE, REGIONS } from "./capitals";

export const PATTERNS = [
  "Stripes",
  "Dots",
  "Topography",
  "Waves",
  "Grid",
  "Plain",
  "Splatter",
  "City noise",
  "Check",
  "Gradient",
] as const;

export const MATERIALS = ["Leather", "Suede", "Canvas", "Mesh", "Reflective"] as const;

export type Base = "white" | "accent";
export const BASES: readonly { value: Base; label: string }[] = [
  { value: "white", label: "Colour on details" },
  { value: "accent", label: "Colour on body" },
];

// Words for the story template: {quality} follows the material, {rhythm} follows the pattern.
// Leather, suede, canvas, mesh and reflective, and dots, topography, grid, splatter and check, are the owner's exact words.
// Plain has no print, and its story ends in her words "in a clean, quiet rhythm".
const QUALITIES = ["steady as leather", "soft as suede", "easy as canvas", "light as mesh", "sharp as reflected light"] as const;
const RHYTHMS = [
  "striped",
  "dotted",
  "topographic",
  "rolling",
  "gridded",
  null,
  "splattered",
  "restless",
  "checkered",
  "fading",
] as const;

export type Shoe = {
  id: string;
  capital: Capital;
  region: (typeof REGIONS)[number];
  patternIndex: number;
  pattern: (typeof PATTERNS)[number];
  colourIndex: number;
  materialIndex: number;
  material: (typeof MATERIALS)[number];
  /** Colour placement. false: colour on details (white body, accent overlays). true: colour on body (accent body, white overlays). */
  accentBase: boolean;
  base: Base;
  baseLabel: string;
  colourway: string;
  name: string;
  story: string;
};

// The owner's own hero editions, by capital code: the first five she released.
const OWN_HEROES: Record<string, string> = { "31": "3127", "29": "2913", "00": "0040", "70": "7085", "82": "8268" };

// Her order: Seoul, Kyiv, Stockholm, Nairobi, Mexico City.
const OWN_ORDER = ["3127", "2913", "0040", "7085", "8268"] as const;

/** A capital's hero edition: the owner's own for the first five, otherwise the code AB followed by B then A. */
export function heroIdOf(code: string): string {
  return OWN_HEROES[code] ?? `${code}${code[1]}${code[0]}`;
}

// Seoul comes in all ten patterns: the hero #3127 (Topography) and nine more that differ from it only in the pattern.
const SEOUL_PATTERNS: readonly string[] = PATTERNS.map((_, pattern) => `31${pattern}7`);

/** The editions that are one shoe in every pattern, in pattern order, when this ID is one of them; otherwise null. */
export function patternFamily(id: string): readonly string[] | null {
  return SEOUL_PATTERNS.includes(id) ? SEOUL_PATTERNS : null;
}

// Seoul's Topography also comes in every material and colour placement: #3127 with only the base changed.
const SEOUL_MATERIALS: readonly string[] = Array.from({ length: 10 }, (_, colourway) => `312${colourway}`);

/** The editions that are one shoe in every material and colour placement, when this ID is one of them; otherwise null. */
export function materialFamily(id: string): readonly string[] | null {
  return SEOUL_MATERIALS.includes(id) ? SEOUL_MATERIALS : null;
}

// Capitals whose chooser only offers what has a photo: a choice that leads to none is shown dimmed and cannot be tapped.
const LIMITED_CHOOSERS: readonly string[] = ["31"];

export function limitsChoices(code: string): boolean {
  return LIMITED_CHOOSERS.includes(code);
}

const byName = (a: Capital, b: Capital) => a.name.localeCompare(b.name, "en");

/** Every capital, A to Z by capital name: the order of every list of capitals. */
export const CAPITALS_AZ: readonly Capital[] = [...CAPITALS].sort(byName);

/**
 * The hero editions, one per capital: the owner's first five in her order, then the rest A to Z by capital.
 * A hero edition whose photos are not made yet stays out of the slider.
 */
export const RELEASED: readonly string[] = [
  ...OWN_ORDER,
  ...CAPITALS_AZ.filter((c) => !OWN_HEROES[c.code]).map((c) => heroIdOf(c.code)),
];

/** What each of the passport's three close-ups shows. */
export function closeUpTitles(shoe: Shoe): Record<"heel-tab" | "symbol" | "lace-tag", string> {
  return {
    "heel-tab": `Heel tab · ${shoe.capital.localName}`,
    symbol: `${shoe.capital.symbol} embroidery`,
    "lace-tag": `Lace tag · ${shoe.capital.name.toUpperCase()}`,
  };
}

/** Keeps only digits, at most four: what people type or paste becomes an ID in progress. */
export function cleanId(input: string): string {
  return input.replace(/\D/g, "").slice(0, 4);
}

export function capitalByCode(code: string): Capital | undefined {
  return /^\d\d$/.test(code) ? CAPITALS[Number(code)] : undefined;
}

/** The Find tab's "Part of the world" choices, in the owner's order. */
export const WORLD_PARTS = [
  "Europe",
  "Asia",
  "Middle East & Caucasus",
  "Africa",
  "North America & Caribbean",
  "South America",
  "Oceania",
] as const;
export type WorldPart = (typeof WORLD_PARTS)[number];

// Regions 0 to 8 by the first digit of the code. Region 9 is split: Canberra, Wellington and Suva are Oceania.
const PART_BY_REGION: readonly WorldPart[] = [
  "Europe",
  "Europe",
  "Europe",
  "Asia",
  "Asia",
  "Middle East & Caucasus",
  "Africa",
  "Africa",
  "North America & Caribbean",
];
const OCEANIA = ["97", "98", "99"];

export function partOf(capital: Capital): WorldPart {
  const part = PART_BY_REGION[Number(capital.code[0])];
  return part ?? (OCEANIA.includes(capital.code) ? "Oceania" : "South America");
}

export function regionOf(capital: Capital): (typeof REGIONS)[number] {
  return REGIONS[Number(capital.code[0])];
}

// Symbols whose first word is a name keep their capital letter inside the story.
const NAMED = new Set(["Zytglogge", "Monas", "Humo", "Angora", "Sankofa"]);

/** A symbol as it reads mid-sentence: "Three crowns" becomes "three crowns", "Eiffel Tower outline" stays. */
export function symbolInSentence(symbol: string): string {
  const first = symbol.split(" ")[0];
  if (NAMED.has(first) || /[A-ZÀ-Þ]/.test(symbol.slice(1))) return symbol;
  return symbol[0].toLowerCase() + symbol.slice(1);
}

/** The shoe for an ID, or null when the ID is not four digits. */
export function decode(id: string): Shoe | null {
  if (!/^\d{4}$/.test(id)) return null;
  const capital = capitalByCode(id.slice(0, 2));
  if (!capital) return null;
  const patternIndex = Number(id[2]);
  const colourIndex = Number(id[3]);
  const materialIndex = Math.floor(colourIndex / 2);
  const material = MATERIALS[materialIndex];
  const accentBase = colourIndex % 2 === 1;
  const baseLabel = accentBase ? "Colour on body" : "Colour on details";
  return {
    id,
    capital,
    region: regionOf(capital),
    patternIndex,
    pattern: PATTERNS[patternIndex],
    colourIndex,
    materialIndex,
    material,
    accentBase,
    base: accentBase ? "accent" : "white",
    baseLabel,
    colourway: `${material} · ${baseLabel.toLowerCase()}`,
    // No number in the name: IDs stay in code and links, never on screen.
    name: `${capital.name} ${capital.symbol}`,
    story: `Born in ${capital.name}, carrying its ${symbolInSentence(capital.symbol)}, it moves ${
      QUALITIES[materialIndex]
    } ${RHYTHMS[patternIndex] ? `to a ${RHYTHMS[patternIndex]} rhythm` : "in a clean, quiet rhythm"}.`,
  };
}

/** A random ID out of all 10,000; `not` keeps it different from IDs already on screen. */
export function randomId(not: readonly string[] = [], random: () => number = Math.random): string {
  for (;;) {
    const id = String(Math.floor(random() * 10000)).padStart(4, "0");
    if (!not.includes(id)) return id;
  }
}

/** Swaps the capital of an ID in progress and keeps its last two digits. */
export function withCapital(id: string, code: string): string {
  return code + id.slice(2, 4).padEnd(2, "0");
}

/** Whether dark ink reads better than white on this accent. */
export function inkOn(hex: string): boolean {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
}

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/**
 * Capitals whose country or capital (or local name) holds the search text, within the chosen part of the world when one is
 * chosen. Always A to Z by capital name.
 */
export function findCapitals(query: string, part: WorldPart | null = null): Capital[] {
  const q = fold(query);
  return CAPITALS_AZ.filter((c) => {
    if (part && partOf(c) !== part) return false;
    if (!q) return true;
    return [c.country, c.name, c.localName, c.aliases ?? ""].some((field) => fold(field).includes(q));
  });
}

/** What is chosen in each filter group: one value at most, and an empty list means no choice. */
export type EditionFilter = { patterns: readonly number[]; materials: readonly number[]; bases: readonly Base[] };

export type FilterGroup = keyof EditionFilter;

/** Whether tapping this filter button, with the other groups as they are, lands on an edition that has a photo. */
export function leadsToPhoto<G extends FilterGroup>(
  code: string,
  filter: EditionFilter,
  group: G,
  value: EditionFilter[G][number],
  withPhoto: readonly string[],
): boolean {
  return withPhoto.includes(chosenEdition(code, { ...filter, [group]: [value] }));
}

/**
 * The edition a capital's chooser asks for: its hero edition, with the pattern, material and colour placement
 * replaced by whichever of them is chosen.
 */
export function chosenEdition(code: string, filter: EditionFilter): string {
  const hero = heroIdOf(code);
  const pattern = filter.patterns[0] ?? Number(hero[2]);
  const material = filter.materials[0] ?? Math.floor(Number(hero[3]) / 2);
  const base = filter.bases[0] ?? (Number(hero[3]) % 2 === 1 ? "accent" : "white");
  return `${code}${pattern}${material * 2 + (base === "accent" ? 1 : 0)}`;
}

/**
 * The edition to show for a wanted one, out of the editions that have a photo: the wanted one itself when it is
 * among them, otherwise the closest of the same capital. The same pattern counts first, then the same material,
 * then the same colour placement; among equals the capital's hero edition leads. Null when the capital has none.
 */
export function closestEdition(wanted: string, withPhoto: readonly string[]): string | null {
  const code = wanted.slice(0, 2);
  const hero = heroIdOf(code);
  const score = (id: string) =>
    (id[2] === wanted[2] ? 4 : 0) +
    (Math.floor(Number(id[3]) / 2) === Math.floor(Number(wanted[3]) / 2) ? 2 : 0) +
    (Number(id[3]) % 2 === Number(wanted[3]) % 2 ? 1 : 0) +
    (id === hero ? 0.5 : 0);
  let best: string | null = null;
  for (const id of withPhoto) {
    if (id.slice(0, 2) !== code) continue;
    if (best === null || score(id) > score(best)) best = id;
  }
  return best;
}
