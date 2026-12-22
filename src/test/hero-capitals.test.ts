import { describe, expect, test } from "vitest";

import { canRegenerateEdition, colourName, editionPrompt, HERO_IDS, heroIdOf, isOwnHero } from "@/lib/edition-prompts";

describe("every capital has one hero edition to photograph", () => {
  test("hero edition = AB + B + A, except the owner's five", () => {
    expect(heroIdOf("01")).toBe("0110");
    expect(heroIdOf("56")).toBe("5665");
    expect(heroIdOf("31")).toBe("3127");
    expect(HERO_IDS.length).toBe(100);
  });

  test("only hero editions can be photographed", () => {
    expect(canRegenerateEdition("0110")).toBe(true);
    expect(canRegenerateEdition("0111")).toBe(false);
    expect(editionPrompt("0111", "main")).toBeNull();
    expect(isOwnHero("3127")).toBe(true);
    expect(isOwnHero("0110")).toBe(false);
  });

  test("a new hero edition is described in the same words as the owner's five", () => {
    const main = editionPrompt("0110", "main")!;
    expect(main).toContain("plain ivory studio background (#F6F1E7)");
    expect(main).toContain("Nike Air Force 1 Low");
    expect(main).toContain("Base panels: white smooth full-grain leather.");
    expect(main).toContain("blue (#8FB8C9) leather with small white dots");
    expect(main).toContain("Heel tab embroidered with the text 'Oslo'");
    expect(main).toContain("engraved with the word 'OSLO' in capital letters, no number on it");
    expect(editionPrompt("0220", "heel-tab")).toContain("'København'");
    expect(editionPrompt("0220", "main")).toContain("Tongue label: 'COPENHAGEN · København'");
    expect(editionPrompt("5665", "symbol")).toContain("date palm");
    expect(colourName("#1F3A68")).toBe("deep blue");
  });
});
