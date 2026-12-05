import { ImageResponse } from "next/og";

/**
 * The home-screen icon for iPhone and iPad, which don't take SVG icons: the
 * same "SH" monogram as `icon.svg`, rendered to a PNG once at build time.
 */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#141417",
          color: "#fafaf8",
          fontSize: 78,
          fontWeight: 700,
          letterSpacing: 2,
        }}
      >
        SH
      </div>
    ),
    size,
  );
}
