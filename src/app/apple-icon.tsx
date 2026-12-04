import { ImageResponse } from "next/og";
import { grassIconSvg, ICON_BACKGROUND, ICON_UNITS } from "@/modules/brand/favicon";

/**
 * The home-screen icon for iPhone and iPad, which don't take SVG icons: the
 * same grass block as `icon.svg`, rendered to a PNG once at build time.
 *
 * Drawn at 176px (11px per icon unit, so every texel lands on whole pixels)
 * and centred in the 180px canvas on the outline colour, which makes the 2px
 * margin invisible.
 */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const DRAWN = ICON_UNITS * 11;

export default function AppleIcon() {
  const src = `data:image/svg+xml;base64,${Buffer.from(grassIconSvg()).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: ICON_BACKGROUND,
        }}
      >
        <img src={src} width={DRAWN} height={DRAWN} alt="" />
      </div>
    ),
    size,
  );
}
