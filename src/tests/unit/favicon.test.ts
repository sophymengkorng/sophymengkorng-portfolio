import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { grassIconSvg, ICON_UNITS } from "@/modules/brand/favicon";

describe("grassIconSvg", () => {
  it("matches the committed src/app/icon.svg (regenerate it if this fails, see favicon.ts)", () => {
    const committed = readFileSync(join(process.cwd(), "src/app/icon.svg"), "utf8");
    expect(committed).toBe(grassIconSvg());
  });

  it("keeps every shape on whole units inside the icon", () => {
    const svg = grassIconSvg();
    for (const [, x, y, w, h] of svg.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"/g)) {
      expect(Number(x) + Number(w)).toBeLessThanOrEqual(ICON_UNITS - 1);
      expect(Number(y) + Number(h)).toBeLessThanOrEqual(ICON_UNITS - 1);
    }
    expect(svg).toContain(`viewBox="0 0 ${ICON_UNITS} ${ICON_UNITS}"`);
  });
});
