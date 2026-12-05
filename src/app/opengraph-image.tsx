import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { IDENTITY } from "@/modules/portfolio/content";
import { EMPLOYER, LOCATION } from "@/modules/seo/seo";

/**
 * The card shown when the site is shared (and the Person image in the JSON-LD):
 * photo, name, role. Rendered once at build time in the light palette.
 */
export const alt = `${IDENTITY.name} — ${IDENTITY.role}, ${LOCATION.country}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const photo = await readFile(join(process.cwd(), "src/assets/somonor-hong.png"));
  const src = `data:image/png;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 64,
          padding: "80px 88px",
          background: "#fafaf8",
          color: "#141417",
          fontFamily: "sans-serif",
        }}
      >
        <img
          src={src}
          width={300}
          height={300}
          alt=""
          style={{ borderRadius: 36, border: "1px solid #e8e6e1", objectFit: "cover" }}
        />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 26, color: "#0e7a6c", letterSpacing: 2, textTransform: "uppercase" }}>
            {IDENTITY.role}
          </div>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 700, letterSpacing: -3, marginTop: 18 }}>
            {IDENTITY.name}
          </div>
          <div style={{ display: "flex", fontSize: 34, color: "#3a3a41", marginTop: 20, maxWidth: 680 }}>
            Laravel · NestJS · Spring Boot · PostgreSQL
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "#66666f", marginTop: 28 }}>
            {`${EMPLOYER.name} · ${LOCATION.country} · cachewraith.com`}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
