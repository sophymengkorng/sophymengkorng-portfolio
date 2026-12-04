import { describe, expect, it } from "vitest";
import { blockTextures, ISLAND_MAP, islandSize, islandTiles, TILE } from "@/modules/scene/pixelIsland";

describe("ISLAND_MAP", () => {
  it("is a rectangle of known characters", () => {
    const width = ISLAND_MAP[0]?.length;
    for (const row of ISLAND_MAP) {
      expect(row).toHaveLength(width ?? 0);
      expect(row).toMatch(/^[.GDSLWOAXC]+$/);
    }
  });

  it("only places surface blocks and the tree's trunk on something solid", () => {
    const solid = (x: number, y: number) => (ISLAND_MAP[y]?.[x] ?? ".") !== ".";
    for (const { x, y, block } of islandTiles()) {
      if (block === "glow" || block === "command" || block === "log") {
        expect(solid(x, y + 1), `${block} at ${x},${y}`).toBe(true);
      }
    }
  });
});

describe("islandTiles", () => {
  it("returns one tile per solid character, with its block", () => {
    const tiles = islandTiles(["G.", ".S"]);
    expect(tiles).toEqual([
      { x: 0, y: 0, block: "grass" },
      { x: 1, y: 1, block: "stone" },
    ]);
  });

  it("measures the map in blocks", () => {
    expect(islandSize(["GG.", "D"])).toEqual({ cols: 3, rows: 2 });
  });
});

describe("blockTextures", () => {
  it("is deterministic", () => {
    expect(blockTextures()).toEqual(blockTextures());
  });

  it("keeps every texel inside the tile and never repeats the base colour", () => {
    for (const { base, texels } of Object.values(blockTextures())) {
      for (const [x, y, color] of texels) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThan(TILE);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThan(TILE);
        expect(color).not.toBe(base);
      }
    }
  });

  it("has a texture for every block the map uses", () => {
    const textures = blockTextures();
    for (const { block } of islandTiles()) expect(textures[block]).toBeDefined();
  });
});
