import { blockTextures } from "@/modules/scene/pixelIsland";

/**
 * The site icon: the grass block from the navbar logo, drawn from the same
 * texture as the hero island's grass, with a dark outline so it reads on both
 * light and dark browser tab bars.
 *
 * 16 units square: a 1-unit outline around 7x7 texels at 2 units each. Every
 * edge falls on a whole unit, so at the usual 16px and 32px tab sizes every
 * texel is a crisp 1px or 2px square, never a blurred half-pixel.
 *
 * `src/app/icon.svg` is this function's output written to disk (Next serves
 * that file as `<link rel="icon">`); `favicon.test.ts` fails if the two drift.
 * Regenerate it with:
 *   bun -e 'import { grassIconSvg } from "./src/modules/brand/favicon.ts"; await Bun.write("src/app/icon.svg", grassIconSvg())'
 */

export const ICON_UNITS = 16;
const OUTLINE = "#1b1b1b";
const TEXELS = 7;
const TEXEL_UNITS = 2;

export function grassIconSvg(): string {
  const { base, texels } = blockTextures().grass;

  const rects = texels
    .filter(([x, y]) => x < TEXELS && y < TEXELS)
    .map(
      ([x, y, color]) =>
        `<rect x="${1 + x * TEXEL_UNITS}" y="${1 + y * TEXEL_UNITS}" width="${TEXEL_UNITS}" height="${TEXEL_UNITS}" fill="${color}"/>`,
    )
    .join("");

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ICON_UNITS} ${ICON_UNITS}" shape-rendering="crispEdges">` +
    `<rect width="${ICON_UNITS}" height="${ICON_UNITS}" fill="${OUTLINE}"/>` +
    `<rect x="1" y="1" width="${TEXELS * TEXEL_UNITS}" height="${TEXELS * TEXEL_UNITS}" fill="${base}"/>` +
    rects +
    `</svg>\n`
  );
}

/** Outline colour, also used as the padding around the Apple touch icon. */
export const ICON_BACKGROUND = OUTLINE;
