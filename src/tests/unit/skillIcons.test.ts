import { describe, expect, it } from "vitest";
import { CORE_SKILLS, SKILL_GROUPS } from "@/modules/portfolio/content";
import { luminance, skillIcon } from "@/modules/portfolio/skillIcons";

describe("skillIcon", () => {
  it("has a logo for every listed skill", () => {
    const names = [...SKILL_GROUPS.flatMap((group) => group.items.map((item) => item.name)), ...CORE_SKILLS.map((skill) => skill.name)];
    for (const name of names) {
      expect(skillIcon(name), name).not.toBeNull();
    }
  });

  it("leaves near-black brands to currentColor so they show in dark mode", () => {
    expect(skillIcon("Next.js")?.color).toBeNull();
    expect(skillIcon("Laravel")?.color).toBe("#FF2D20");
  });

  it("returns null for unknown names, including inherited keys", () => {
    expect(skillIcon("COBOL")).toBeNull();
    expect(skillIcon("constructor")).toBeNull();
  });
});

describe("luminance", () => {
  it("spans black to white", () => {
    expect(luminance("000000")).toBe(0);
    expect(luminance("FFFFFF")).toBeCloseTo(1);
  });
});
