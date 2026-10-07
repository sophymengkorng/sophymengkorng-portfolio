import { ImageResponse } from "next/og";
import { IDENTITY } from "@/modules/portfolio/content";
import { ALTERNATE_NAMES, LOCATION } from "@/modules/seo/seo";

/**
 * The card shown when the site is shared (and the Person image in the JSON-LD).
 * Rendered once at build time; the night palette from `tokens.css`.
 */
export const alt = `${IDENTITY.name} — Backend Developer, ${LOCATION.country}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#0f1115",
          color: "#f3efe3",
          fontFamily: "monospace",
        }}
      >
        <div style={{ height: 8, width: 160, background: "#6fcf3a", marginBottom: 32 }} />
        <div style={{ fontSize: 32, color: "#ffff55" }}>{IDENTITY.joined}</div>
        <div style={{ fontSize: 112, fontWeight: 700, marginTop: 24 }}>{IDENTITY.name}</div>
        <div style={{ fontSize: 44, marginTop: 16, opacity: 0.85 }}>
          {`Backend Developer · Freelancer · ${LOCATION.country}`}
        </div>
        <div style={{ fontSize: 30, marginTop: 40, opacity: 0.6 }}>
          {`aka ${ALTERNATE_NAMES[1]} · Laravel · NestJS · Spring Boot · Next.js`}
        </div>
      </div>
    ),
    size,
  );
}
