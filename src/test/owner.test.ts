import { describe, expect, test } from "vitest";

import { canRegenerateEdition, editionPrompt } from "@/lib/edition-prompts";
import { isOwnerEmail, OWNER_EMAIL } from "@/lib/owner";

describe("Regenerate is for the owner's account only", () => {
  test("only the owner's email passes, whatever its capitals", () => {
    expect(isOwnerEmail("Owner@Example.com", "owner@example.com")).toBe(true);
    expect(isOwnerEmail("someone@example.com", "owner@example.com")).toBe(false);
    expect(isOwnerEmail(null, "owner@example.com")).toBe(false);
  });

  test("while no owner email is set, nobody passes", () => {
    expect(isOwnerEmail("anyone@example.com", "")).toBe(false);
    expect(isOwnerEmail("", "")).toBe(false);
    if (OWNER_EMAIL === "") expect(isOwnerEmail("anyone@example.com")).toBe(false);
  });
});

describe("photo requests", () => {
  test("only the five described editions can be regenerated", () => {
    expect(["3127", "2913", "0040", "7085", "8268"].every(canRegenerateEdition)).toBe(true);
    expect(canRegenerateEdition("3120")).toBe(false);
    expect(editionPrompt("3120", "main")).toBeNull();
  });

  test("ivory background, capital name on the lace tag, no pair number", () => {
    const prompt = editionPrompt("8268", "lace-tag")!;
    expect(prompt).toContain("'MEXICO CITY'");
    expect(prompt).toContain("#F6F1E7");
    expect(prompt).not.toContain("8268");
  });
});
