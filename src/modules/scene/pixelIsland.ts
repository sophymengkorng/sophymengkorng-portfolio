/**
 * The hero's floating island, as flat 2D pixel art: a hand-drawn tile map plus
 * a tiny 8x8 texture per block, generated from a fixed seed. Pure data, no DOM,
 * so it renders on the server as one static SVG (`HeroWorld`) and is
 * unit-testable. Replaced the three.js island on 2026-12-04: no WebGL, no
 * frame loop, nothing to download after the HTML.
 */

export type Block = "grass" | "dirt" | "stone" | "leaves" | "log" | "diamond" | "gold" | "glow" | "command";

/** Texels per block edge. 8, not Minecraft's 16: at hero size each texel is ~3px, which reads as pixel art. */
export const TILE = 8;

const LEGEND: Readonly<Record<string, Block>> = {
  G: "grass",
  D: "dirt",
  S: "stone",
  L: "leaves",
  W: "log",
  O: "diamond",
  A: "gold",
  X: "glow",
  C: "command",
};

/**
 * Front view, one character per block, `.` is air. A tree on the left, a
 * glowstone and a raised hill with a command block on the right, and a stone
 * underside tapering to a point with diamond and gold ore in it.
 */
export const ISLAND_MAP: readonly string[] = [
  "....LLLLL.............",
  "...LLLLLLL............",
  "..LLLLLLLLL...........",
  "..LLLLLLLLL......C....",
  "....LLWLL.......GGG...",
  "......W....X....DDDG..",
  ".GGGGGGGGGGGGGGGDDDDG.",
  ".DDDDDDDDDDDDDDDDDDDD.",
  "..DDDDDDDDDDDDDDDDDD..",
  "..SSSSSSOSSSSSSSSSSS..",
  "...SSSSSSSSSSASSSSS...",
  "....SSSOSSSSSSSSSS....",
  ".....SSSSSSSSSSSS.....",
  "......SSSSASSSSS......",
  "........SSSSSS........",
  ".........SSSS.........",
  "..........SS..........",
];

export interface Tile {
  readonly x: number;
  readonly y: number;
  readonly block: Block;
}

/** Every solid tile, in block units. */
export function islandTiles(map: readonly string[] = ISLAND_MAP): Tile[] {
  const tiles: Tile[] = [];
  map.forEach((row, y) => {
    Array.from(row).forEach((char, x) => {
      const block = LEGEND[char];
      if (block) tiles.push({ x, y, block });
    });
  });
  return tiles;
}

/** Size of the map in blocks. */
export function islandSize(map: readonly string[] = ISLAND_MAP): { cols: number; rows: number } {
  return { cols: Math.max(...map.map((row) => row.length)), rows: map.length };
}

// --- textures ------------------------------------------------------------------

export type Rand = () => number;

/** Small deterministic PRNG (mulberry32), so the art is identical on every render. */
export function seeded(seed: number): Rand {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One texture: a base colour plus the texels that differ from it. */
export interface Texture {
  readonly base: string;
  readonly texels: ReadonlyArray<readonly [x: number, y: number, color: string]>;
}

const GRASS = ["#5d9b34", "#4f8a2b", "#6aac3c", "#78b845"] as const;
const DIRT = ["#7a5536", "#6b4a2f", "#8b6240", "#5c3f27"] as const;
const STONE = ["#8a8a8a", "#7c7c7c", "#969696", "#6f6f6f"] as const;
const LEAVES = ["#3b7d27", "#2f6b1f", "#4a8f30", "#255a18"] as const;
const BARK = ["#6b4d2e", "#5a4127", "#4a3520"] as const;
const GLOW = ["#f6d27a", "#e2a847", "#fff1b0", "#b77a2e"] as const;
const COMMAND = ["#c77b3a", "#b36a2f", "#d68b48"] as const;

function pick<T>(items: readonly T[], rand: Rand): T {
  return items[Math.floor(rand() * items.length)] as T;
}

/** Fills the tile with noise from `palette`; texels equal to the base are left out. */
function texture(seed: number, palette: readonly string[], paint?: (x: number, y: number, rand: Rand) => string | null): Texture {
  const rand = seeded(seed);
  const base = palette[0] as string;
  const texels: Array<readonly [number, number, string]> = [];

  for (let y = 0; y < TILE; y++) {
    for (let x = 0; x < TILE; x++) {
      const color = paint?.(x, y, rand) ?? pick(palette, rand);
      if (color !== base) texels.push([x, y, color]);
    }
  }
  return { base, texels };
}

/** Ore: stone with two small clusters of the ore's colours. */
function ore(seed: number, colors: readonly string[]): Texture {
  const spots = [
    [2, 2],
    [5, 5],
  ] as const;
  return texture(seed, STONE, (x, y, rand) => {
    const near = spots.some(([cx, cy]) => Math.abs(x - cx) + Math.abs(y - cy) <= 1);
    return near && rand() < 0.8 ? pick(colors, rand) : null;
  });
}

export function blockTextures(): Readonly<Record<Block, Texture>> {
  return {
    dirt: texture(1, DIRT),
    stone: texture(2, STONE),
    // Grass block seen from the side: two rows of grass, a ragged fringe, dirt below.
    grass: texture(3, DIRT, (x, y, rand) => {
      if (y < 2) return pick(GRASS, rand);
      if (y === 2 && (x % 3 === 0 || rand() < 0.35)) return pick(GRASS, rand);
      return null;
    }),
    leaves: texture(4, LEAVES),
    // Bark runs in vertical stripes.
    log: texture(5, BARK, (x, _y, rand) => (rand() < 0.7 ? (BARK[x % 3] as string) : null)),
    diamond: ore(6, ["#5ee8e0", "#2cb8b0", "#d7fffc"]),
    gold: ore(7, ["#f8d23c", "#d9a820", "#fff08a"]),
    glow: texture(8, GLOW),
    // A framed block with a `>_` prompt on it.
    command: texture(9, COMMAND, (x, y) => {
      if (x === 0 || y === 0 || x === TILE - 1 || y === TILE - 1) return "#5b2f12";
      if ((x === 2 && (y === 3 || y === 5)) || (x === 3 && y === 4) || (y === 5 && (x === 4 || x === 5))) return "#fff4d6";
      return null;
    }),
  };
}
