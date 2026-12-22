import { describe, expect, test } from "bun:test";

import { closeUpPrompts, photoPrompt, tongueLabel } from "./photo-prompt";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { RELEASED, CAPITALS, cleanId, closeUpTitles, decode, editionsOf, findCapitals, LOCAL_NAME_NOTE, randomId, REGIONS, withCapital } from "./shoe";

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

  test("region narrows the results", () => {
    expect(findCapitals("", 3).map((c) => c.code)).toEqual(["30", "31", "32", "33", "34", "35", "36", "37", "38", "39"]);
    expect(findCapitals("Kyiv", 3)).toEqual([]);
  });

  test("pattern, material and base filter a capital's 100 editions", () => {
    const none = { pattern: null, material: null, base: null };
    expect(editionsOf("31", none).length).toBe(100);
    expect(editionsOf("31", { ...none, pattern: 4 }).length).toBe(10);
    expect(editionsOf("31", { ...none, material: 3 }).length).toBe(20);
    expect(editionsOf("31", { ...none, base: "accent" }).length).toBe(50);
    expect(editionsOf("31", { pattern: 4, material: 3, base: "accent" })).toEqual(["3147"]);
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
  test("only the owner's five are released", () => {
    expect([...RELEASED].sort()).toEqual(["0040", "2913", "3127", "7085", "8268"]);
    expect(RELEASED.map((id) => decode(id)!.capital.name)).toEqual(["Seoul", "Kyiv", "Stockholm", "Nairobi", "Mexico City"]);
  });

  test("all five have their fixed photos: main, small copy and three close-ups", () => {
    for (const id of RELEASED) {
      for (const kind of ["main", "thumb", "heel-tab", "symbol", "lace-tag"]) {
        expect(existsSync(join(import.meta.dir, "../assets/editions", `${id}-${kind}.jpg`))).toBe(true);
      }
    }
  });

  test("the owner's exact stories", () => {
    expect(RELEASED.map((id) => decode(id)!.story)).toEqual([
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
      expect(shoe.name).not.toMatch(/\d/);
      expect(Object.values(closeUpTitles(shoe)).join(" ")).not.toMatch(/\d/);
    }
    expect(closeUpTitles(decode("8268")!)["lace-tag"]).toBe("Lace tag · MEXICO CITY");
  });
});
