import { describe, expect, test } from "bun:test";

import { closeUpPrompts, photoPrompt, tongueLabel } from "./photo-prompt";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { editionPrompt, SEOUL_COMBO_IDS, SEOUL_MATERIAL_IDS, SEOUL_PATTERN_IDS, seoulReferenceId, heroIdOf as serverHeroIdOf } from "../../src/lib/edition-prompts";
import { HERO_CAPITALS } from "../../src/lib/hero-capitals";
import { choose, clearFilters, getFilters, setFilters } from "./filters";
import { RELEASED, CAPITALS, cleanId, closeUpTitles, decode, chosenEdition, closestEdition, findCapitals, heroIdOf, LOCAL_NAME_NOTE, randomId, REGIONS, withCapital, WORLD_PARTS } from "./shoe";

describe("ID rule ABCD", () => {
  test("AB = capital, C = pattern, D = colourway", () => {
    const shoe = decode("3147")!;
    expect(shoe.capital.name).toBe("Seoul");
    expect(shoe.capital.country).toBe("South Korea");
    expect(shoe.capital.localName).toBe("서울");
    expect(shoe.pattern).toBe("Grid");
    expect(shoe.material).toBe("Mesh"); // floor(7 / 2) = 3
    expect(shoe.base).toBe("accent"); // 7 % 2 = 1
  });

  test("colourway: material = floor(D/2), even D is a white base", () => {
    expect(decode("0000")!.material).toBe("Leather");
    expect(decode("0000")!.base).toBe("white");
    expect(decode("0003")!.material).toBe("Suede");
    expect(decode("0004")!.material).toBe("Canvas");
    expect(decode("0008")!.material).toBe("Reflective");
    expect(decode("0009")!.base).toBe("accent");
  });

  test("patterns 0-9", () => {
    expect(decode("2900")!.pattern).toBe("Stripes");
    expect(decode("2970")!.pattern).toBe("City noise");
    expect(decode("2990")!.pattern).toBe("Gradient");
  });

  test("name and story templates", () => {
    const shoe = decode("8205")!;
    expect(shoe.name).toBe("Mexico City Axolotl");
    expect(decode("3127")!.name).toBe("Seoul Magpie");
    expect(shoe.story).toMatch(/^Born in Mexico City, carrying its axolotl, it moves [\w ]+ to a \w+ rhythm\.$/);
    expect(decode("1000")!.story).toContain("carrying its Eiffel Tower outline,");
  });

  test("all 10,000 IDs are shoes, each one different", () => {
    expect(decode("7012")).toEqual(decode("7012"));
    const seen = new Set<string>();
    for (let n = 0; n < 10000; n++) {
      const shoe = decode(String(n).padStart(4, "0"))!;
      seen.add(`${shoe.capital.code}|${shoe.patternIndex}|${shoe.colourIndex}`);
    }
    expect(seen.size).toBe(10000);
  });

  test("anything but four digits is not a shoe", () => {
    expect(decode("314")).toBeNull();
    expect(decode("31a7")).toBeNull();
  });

  test("input cleaning, capital swap and random over all capitals", () => {
    expect(cleanId("#31 47x9")).toBe("3147");
    expect(withCapital("3147", "70")).toBe("7047");
    const capitals = new Set<string>();
    for (let i = 0; i < 3000; i++) capitals.add(decode(randomId(["3147"]))!.capital.code);
    expect(capitals.size).toBe(100);
  });
});

describe("100 capitals", () => {
  test("one capital per code 00-99, with country, and regions by first digit", () => {
    expect(CAPITALS.length).toBe(100);
    CAPITALS.forEach((c, i) => {
      expect(c.code).toBe(String(i).padStart(2, "0"));
      expect(c.country.length).toBeGreaterThan(0);
      expect(c.accent).toMatch(/^#[0-9A-F]{6}$/);
    });
    expect(REGIONS.length).toBe(10);
    expect(decode("0900")!.region).toBe("Nordics & British Isles");
    expect(decode("2900")!.region).toBe("Southern & Eastern Europe");
    expect(decode("9900")!.region).toBe("South America & Oceania");
    expect(decode("4300")!.capital.name).toBe("Thimphu");
    expect(LOCAL_NAME_NOTE).toBe("Unverified — needs native speaker check");
  });
});

describe("Find and filters", () => {
  test("search matches country or capital", () => {
    expect(findCapitals("Ukraine").map((c) => c.code)).toEqual(["29"]);
    expect(findCapitals("kyiv").map((c) => c.code)).toEqual(["29"]);
    expect(findCapitals("reykjavik").map((c) => c.code)).toEqual(["04"]);
    expect(findCapitals("").length).toBe(100);
  });

  test("capitals are listed A to Z by capital name: the full list, a region and search results", () => {
    const sorted = (names: string[]) => [...names].sort((a, b) => a.localeCompare(b, "en"));
    const all = findCapitals("").map((c) => c.name);
    expect(all).toEqual(sorted(all));
    expect(all[0]).toBe("Abu Dhabi");
    const part = findCapitals("", "Asia").map((c) => c.name);
    expect(part.length).toBe(20);
    expect(part).toEqual(sorted(part));
    const search = findCapitals("an").map((c) => c.name);
    expect(search.length).toBeGreaterThan(3);
    expect(search).toEqual(sorted(search));
  });

  test("part of the world: one choice, mapped as the owner listed", () => {
    const codes = (part: Parameters<typeof findCapitals>[1]) => findCapitals("", part).map((c) => c.code).sort();
    expect(WORLD_PARTS).toEqual(["Europe", "Asia", "Middle East & Caucasus", "Africa", "North America & Caribbean", "South America", "Oceania"]);
    expect(findCapitals("", null).length).toBe(100);
    expect(codes("Europe").every((c) => "012".includes(c[0]!))).toBe(true);
    expect(codes("Europe").length).toBe(30);
    expect(codes("Asia").every((c) => "34".includes(c[0]!))).toBe(true);
    expect(codes("Middle East & Caucasus").every((c) => c[0] === "5")).toBe(true);
    expect(codes("Africa").every((c) => "67".includes(c[0]!))).toBe(true);
    expect(codes("Africa").length).toBe(20);
    expect(codes("North America & Caribbean").every((c) => c[0] === "8")).toBe(true);
    expect(findCapitals("", "South America").map((c) => c.name)).toEqual(["Bogotá", "Brasília", "Buenos Aires", "Lima", "Montevideo", "Quito", "Santiago"]);
    expect(findCapitals("", "Oceania").map((c) => c.name)).toEqual(["Canberra", "Suva", "Wellington"]);
    expect(findCapitals("Kyiv", "Asia")).toEqual([]);
    expect(findCapitals("Kyiv", "Europe").map((c) => c.code)).toEqual(["29"]);
  });

  test("Wellington carries one name, WELLINGTON, on the shoe and in the data", () => {
    expect(CAPITALS.find((c) => c.code === "98")!.localName).toBe("WELLINGTON");
    const main = editionPrompt("9889", "main")!;
    expect(main).toContain("'WELLINGTON'");
    expect(main).not.toContain("Whanganui");
    expect(editionPrompt("9889", "heel-tab")).toContain("'WELLINGTON'");
  });

  test("the chooser asks for the hero edition with whatever is chosen replaced", () => {
    const none = { patterns: [], materials: [], bases: [] };
    expect(chosenEdition("31", none)).toBe("3127");
    expect(chosenEdition("31", { ...none, patterns: [4] })).toBe("3147");
    expect(chosenEdition("31", { ...none, materials: [0] })).toBe("3121");
    expect(chosenEdition("31", { ...none, bases: ["white"] })).toBe("3126");
    expect(chosenEdition("01", { patterns: [5], materials: [4], bases: ["accent"] })).toBe("0159");
  });

  test("a combination without a photo shows the closest one of the same capital: pattern first, then material, then placement", () => {
    const seoul = ["2913", "3107", "3127", "3147"];
    expect(closestEdition("3147", seoul)).toBe("3147"); // its own photo
    expect(closestEdition("3141", seoul)).toBe("3147"); // same pattern beats same material elsewhere
    expect(closestEdition("3197", seoul)).toBe("3127"); // no such pattern: equal on the rest, the hero leads
    expect(closestEdition("3140", ["3127", "3146", "3141"])).toBe("3141"); // same pattern twice: same material wins
    expect(closestEdition("3140", ["3147", "3120"])).toBe("3147"); // pattern outweighs material and placement together
    expect(closestEdition("3192", ["3107", "3112"])).toBe("3112"); // no pattern match: same material next
    expect(closestEdition("3190", ["3103", "3114"])).toBe("3114"); // neither: same colour placement last
    expect(closestEdition("8558", seoul)).toBeNull(); // a capital with no photo at all
  });

  test("Amsterdam's symbol is XXX and Abuja's is City Gate, in the name, the story and the photo request", () => {
    const amsterdam = decode("1111")!;
    expect(amsterdam.capital.symbol).toBe("XXX");
    expect(amsterdam.name).toBe("Amsterdam XXX");
    expect(amsterdam.story).toContain("Born in Amsterdam, carrying its XXX, ");
    expect(editionPrompt("1111", "symbol")!).toContain("three white St Andrew's crosses stacked vertically on a narrow black vertical band");
    const abuja = decode("6666")!;
    expect(abuja.capital.symbol).toBe("City Gate");
    expect(abuja.name).toBe("Abuja City Gate");
    expect(abuja.story).toContain("Born in Abuja, carrying its City Gate, ");
    expect(editionPrompt("6666", "symbol")!).toContain("the Abuja City Gate arch, embroidered in white thread");
  });

  test("one name on the shoe: Brussels is BRUSSELS, and its embroidery is the Manneken Pis with no speech bubble", () => {
    expect(decode("1221")!.capital.localName).toBe("BRUSSELS");
    const main = editionPrompt("1221", "main")!;
    expect(main).toContain("Heel tab embroidered with the text 'BRUSSELS'");
    expect(main).toContain("Tongue label: 'BRUSSELS'.");
    expect(main).toContain("the Manneken Pis");
    expect(main).toContain("with no speech bubble");
    for (const c of CAPITALS) expect(c.localName).not.toMatch(/\/|·/);
  });

  test("Pattern, Material and Colour placement hold one choice each: another button takes it over, the active one turns off", () => {
    expect(choose([], 4)).toEqual([4]);
    expect(choose([4], 7)).toEqual([7]);
    expect(choose([7], 7)).toEqual([]);
    expect(choose(["white"], "accent")).toEqual(["accent"]);
  });

  test("Plain is pattern 5: no print, and its own story ending", () => {
    expect(decode("3157")!.pattern).toBe("Plain");
    expect(decode("3157")!.story).toBe("Born in Seoul, carrying its magpie, it moves light as mesh in a clean, quiet rhythm.");
    expect(decode("2950")!.story).toBe("Born in Kyiv, carrying its chestnut leaf, it moves steady as leather in a clean, quiet rhythm.");
    expect(photoPrompt(decode("3157")!)).toContain("plain white with no print or pattern at all");
    const seoul = editionPrompt("3157", "main")!;
    expect(seoul).toContain("plain white leather with no print or pattern at all");
    expect(seoul).not.toContain("diamond");
    expect(editionPrompt("0550", "main")).toContain("leather with no print or pattern at all");
  });

  test("Clear turns every group off", () => {
    setFilters({ query: "os", part: "Asia", patterns: [2], materials: [1], bases: ["white"] });
    clearFilters();
    expect(getFilters()).toEqual({ query: "os", part: null, patterns: [], materials: [], bases: [] });
  });
});

describe("photo prompt", () => {
  test("carries the edition's details", () => {
    const shoe = decode("3127")!;
    const prompt = photoPrompt(shoe);
    expect(prompt).toContain("Base panels: #4FA38A mesh");
    expect(prompt).toContain("white with fine topographic contour lines in #4FA38A");
    expect(prompt).toContain("Heel tab embroidered with the text '서울'");
    expect(prompt).toContain("Tongue label printed 'SEOUL · 서울'");
    expect(prompt).toContain("embroidery of a magpie on the lateral heel panel");
    expect(prompt).toContain("engraved 'SEOUL'");
    expect(prompt).not.toContain("3127");
    expect(prompt).toContain("ivory background (#F6F1E7)");
    expect(photoPrompt(decode("8268")!)).toContain("engraved 'MEXICO CITY'");
    expect(tongueLabel(decode("8268")!)).toBe("CDMX · CIUDAD DE MÉXICO");
    expect(prompt).toContain("no misspelled text");
    expect(tongueLabel(decode("0000")!)).toBe("STOCKHOLM");
    expect(photoPrompt(decode("3120")!)).toContain("Base panels: white leather");
  });

  test("three close-ups: heel tab, symbol, lace tag", () => {
    expect(closeUpPrompts(decode("2900")!).map((c) => c.key)).toEqual(["heel-tab", "symbol", "lace-tag"]);
    expect(closeUpPrompts(decode("2900")!)[0].prompt).toContain("'Київ'");
  });
});

describe("released editions", () => {
  test("every capital has one hero edition: the owner's five as they are, every other AB + B + A", () => {
    expect(heroIdOf("31")).toBe("3127");
    expect(heroIdOf("29")).toBe("2913");
    expect(heroIdOf("00")).toBe("0040");
    expect(heroIdOf("70")).toBe("7085");
    expect(heroIdOf("82")).toBe("8268");
    expect(heroIdOf("01")).toBe("0110");
    expect(heroIdOf("47")).toBe("4774");
    expect(heroIdOf("99")).toBe("9999");
    expect(RELEASED.length).toBe(100);
    expect(new Set(RELEASED.map((id) => id.slice(0, 2))).size).toBe(100);
  });

  test("the owner's five lead, the rest follow A to Z", () => {
    expect(RELEASED.slice(0, 5).map((id) => decode(id)!.capital.name)).toEqual(["Seoul", "Kyiv", "Stockholm", "Nairobi", "Mexico City"]);
    const rest = RELEASED.slice(5).map((id) => decode(id)!.capital.name);
    expect(rest).toEqual([...rest].sort((a, b) => a.localeCompare(b, "en")));
  });

  test("all five have their fixed photos: main, small copy and three close-ups", () => {
    for (const id of RELEASED.slice(0, 5)) {
      for (const kind of ["main", "thumb", "heel-tab", "symbol", "lace-tag"]) {
        expect(existsSync(join(import.meta.dir, "../assets/editions", `${id}-${kind}.jpg`))).toBe(true);
      }
    }
  });

  test("the owner's exact stories", () => {
    expect(RELEASED.slice(0, 5).map((id) => decode(id)!.story)).toEqual([
      "Born in Seoul, carrying its magpie, it moves light as mesh to a topographic rhythm.",
      "Born in Kyiv, carrying its chestnut leaf, it moves soft as suede to a dotted rhythm.",
      "Born in Stockholm, carrying its three crowns, it moves steady as leather to a gridded rhythm.",
      "Born in Nairobi, carrying its matatu bus, it moves easy as canvas to a checkered rhythm.",
      "Born in Mexico City, carrying its axolotl, it moves sharp as reflected light to a splattered rhythm.",
    ]);
  });

  test("names and lace tags carry no number", () => {
    for (const id of RELEASED) {
      const shoe = decode(id)!;
      // A symbol the owner named with a number of its own (Lisbon's "Tram 28") is not an edition number.
      const own = (text: string) => text.replace(shoe.capital.symbol, "");
      expect(own(shoe.name)).not.toMatch(/\d/);
      expect(own(Object.values(closeUpTitles(shoe)).join(" "))).not.toMatch(/\d/);
    }
    expect(closeUpTitles(decode("8268")!)["lace-tag"]).toBe("Lace tag · MEXICO CITY");
  });
});

describe("the server describes the same capitals", () => {
  test("its copy of the capitals matches the owner's list, and both agree on every hero edition", () => {
    expect(HERO_CAPITALS).toEqual(
      CAPITALS.map((c) => ({
        code: c.code,
        name: c.name,
        heel: c.scriptPending ? c.name : c.localName,
        symbol: c.symbol,
        accent: c.accent,
      })),
    );
    for (const c of CAPITALS) expect(serverHeroIdOf(c.code)).toBe(heroIdOf(c.code));
  });
});

describe("Seoul in every pattern, material and colour placement", () => {
  const none = { patterns: [], materials: [], bases: [] } as const;
  const TEN = ["3107", "3117", "3127", "3137", "3147", "3157", "3167", "3177", "3187", "3197"];

  test("a pattern changes only the pattern and the story, never the name, material or base", () => {
    const hero = decode("3127")!;
    expect(TEN.map((id) => decode(id)!.pattern)).toEqual([
      "Stripes", "Dots", "Topography", "Waves", "Grid", "Plain", "Splatter", "City noise", "Check", "Gradient",
    ]);
    for (const id of TEN) {
      const shoe = decode(id)!;
      expect(shoe.name).toBe("Seoul Magpie");
      expect(shoe.material).toBe(hero.material);
      expect(shoe.base).toBe(hero.base);
    }
    expect(decode("3147")!.story).not.toBe(hero.story);
  });

  test("the nine pattern editions are photographed from the owner's words, main photo only", () => {
    expect([...SEOUL_PATTERN_IDS, "3127"].sort()).toEqual(TEN);
    expect(editionPrompt("3147", "main")).toContain("thin jade square grid lines");
    expect(editionPrompt("3177", "main")).toContain("tiny jade vertical bars of different heights, like a city skyline");
    expect(editionPrompt("3147", "heel-tab")).toBeNull();
  });

  test("each of the nine Topography editions has three close-ups in its own material, with the labels of #3127's", () => {
    for (const id of SEOUL_MATERIAL_IDS) {
      const heel = editionPrompt(id, "heel-tab")!;
      const magpie = editionPrompt(id, "symbol")!;
      const tag = editionPrompt(id, "lace-tag")!;
      expect(heel).toContain("the heel tab seen from the side-rear, embroidered with '서울'");
      expect(magpie).toContain("embroidered magpie");
      expect(magpie).toContain("'서울'");
      expect(tag).toContain("engraved with the word 'SEOUL'");
      for (const prompt of [heel, magpie, tag]) expect(prompt).toContain("same framing, crop, camera angle");
    }
    expect(editionPrompt("3122", "heel-tab")).toContain("soft matte off-white suede with a visible nap");
    expect(editionPrompt("3129", "lace-tag")).toContain("jade-tinted reflective material with a subtle glossy sheen");
    expect(editionPrompt("3129", "lace-tag")).toContain("the Swoosh stay white leather");
  });

  test("nine Topography editions beside #3127, photographed from the owner's words", () => {
    expect(SEOUL_MATERIAL_IDS).toEqual(["3120", "3121", "3122", "3123", "3124", "3125", "3126", "3128", "3129"]);
    const suede = editionPrompt("3122", "main")!;
    expect(suede).toContain("soft matte off-white suede with a visible nap");
    expect(suede).toContain("The overlays (toe cap, eyestay and heel counter) and the Swoosh are jade green (#4FA38A)");
    const reflective = editionPrompt("3129", "main")!;
    expect(reflective).toContain("jade-tinted reflective material with a subtle glossy sheen");
    expect(reflective).toContain("the Swoosh stay white leather");
    for (const id of SEOUL_MATERIAL_IDS) {
      expect(editionPrompt(id, "main")).toContain("'서울'");
      expect(editionPrompt(id, "main")).toContain("topographic contour-line pattern");
      expect(decode(id)!.pattern).toBe("Topography");
      expect(decode(id)!.name).toBe("Seoul Magpie");
    }
    expect(decode("3122")!.story).toContain("soft as suede");
    expect(decode("3120")!.baseLabel).toBe("Colour on details");
  });

  test("10 patterns x 5 materials x 2 colour placements = 100 editions, #3100 to #3199: 19 made before, 81 new", () => {
    const all = [...SEOUL_COMBO_IDS, ...SEOUL_PATTERN_IDS, ...SEOUL_MATERIAL_IDS, "3127"].sort();
    expect(SEOUL_COMBO_IDS).toHaveLength(81);
    expect(all).toEqual(Array.from({ length: 100 }, (_, n) => `31${String(n).padStart(2, "0")}`));
    expect(new Set(all).size).toBe(100);
  });

  test("each of the 81 is the Topography edition of its material and placement with only the pattern changed, main photo only", () => {
    for (const id of SEOUL_COMBO_IDS) {
      expect(seoulReferenceId(id)).toBe(`312${id[3]}`);
      expect(editionPrompt(id, "main")).toContain("'서울'");
      expect(editionPrompt(id, "main")).toContain("'SEOUL'");
      expect(editionPrompt(id, "heel-tab")).toBeNull();
    }
    expect(seoulReferenceId("3147")).toBeNull();
    // Grid on suede, colour on body: her suede, her grid.
    expect(editionPrompt("3143", "main")).toContain("soft matte jade green (#4FA38A) suede");
    expect(editionPrompt("3143", "main")).toContain("thin jade square grid lines");
    // Colour on details: jade overlays, so the print is white.
    expect(editionPrompt("3110", "main")).toContain("smooth white leather with a slight sheen");
    expect(editionPrompt("3110", "main")).toContain("small white dots");
    // Plain = no print.
    expect(editionPrompt("3158", "main")).toContain("with no print or pattern at all");
  });

  test("any combination of pattern, material and colour placement is its own edition", () => {
    const seen = new Set<string>();
    for (let pattern = 0; pattern < 10; pattern++)
      for (let material = 0; material < 5; material++)
        for (const base of ["white", "accent"] as const) {
          const id = chosenEdition("31", { patterns: [pattern], materials: [material], bases: [base] });
          const shoe = decode(id)!;
          expect([shoe.patternIndex, shoe.materialIndex, shoe.base]).toEqual([pattern, material, base]);
          seen.add(id);
        }
    expect(seen.size).toBe(100);
    expect(chosenEdition("31", none)).toBe("3127");
    expect(chosenEdition("31", { ...none, patterns: [4], materials: [1] })).toBe("3143");
  });
});
