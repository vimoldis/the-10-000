import { describe, expect, test } from "bun:test";

import { CAPITALS, cleanId, decode, randomId, withCapital } from "./shoe";

describe("ID rule ABCD", () => {
  test("AB = capital, C = pattern, D = colourway", () => {
    const shoe = decode("3147")!;
    expect(shoe.capital.name).toBe("Seoul");
    expect(shoe.capital.localName).toBe("서울");
    expect(shoe.pattern).toBe("Grid");
    expect(shoe.material).toBe("Mesh"); // floor(7 / 2) = 3
    expect(shoe.accentBase).toBe(true); // 7 % 2 = 1
  });

  test("colourway: material = floor(D/2), even D is a white base", () => {
    expect(decode("0000")!.material).toBe("Leather");
    expect(decode("0000")!.accentBase).toBe(false);
    expect(decode("0003")!.material).toBe("Suede");
    expect(decode("0004")!.material).toBe("Canvas");
    expect(decode("0008")!.material).toBe("Reflective");
    expect(decode("0009")!.accentBase).toBe(true);
  });

  test("patterns 0-9", () => {
    expect(decode("2900")!.pattern).toBe("Stripes");
    expect(decode("2970")!.pattern).toBe("City noise");
    expect(decode("2990")!.pattern).toBe("Gradient");
  });

  test("name and story templates", () => {
    const shoe = decode("8205")!;
    expect(shoe.name).toBe("Mexico City Axolotl · 05/100");
    expect(shoe.story).toMatch(/^Born in Mexico City, carrying its axolotl, it moves \w+ to a \w+ rhythm\.$/);
  });

  test("same ID is always the same shoe, and no two IDs share one", () => {
    expect(decode("7012")).toEqual(decode("7012"));
    const seen = new Set<string>();
    for (const capital of CAPITALS) {
      for (let n = 0; n < 100; n++) {
        const shoe = decode(capital.code + String(n).padStart(2, "0"))!;
        seen.add(`${shoe.capital.code}|${shoe.patternIndex}|${shoe.colourIndex}|${shoe.name}`);
      }
    }
    expect(seen.size).toBe(CAPITALS.length * 100);
  });

  test("IDs without a capital or four digits are not shoes", () => {
    expect(decode("4512")).toBeNull();
    expect(decode("314")).toBeNull();
    expect(decode("31a7")).toBeNull();
  });

  test("input cleaning, capital swap and random", () => {
    expect(cleanId("#31 47x9")).toBe("3147");
    expect(withCapital("3147", "70")).toBe("7047");
    expect(withCapital("4", "29")).toBe("2900");
    for (let i = 0; i < 200; i++) expect(decode(randomId(["3147"]))).not.toBeNull();
    expect(randomId(["3147"])).not.toBe("3147");
  });
});
