import {
  siAngular,
  siBootstrap,
  siCss,
  siDocker,
  siFigma,
  siGit,
  siHtml5,
  siHono,
  siJavascript,
  siJenkins,
  siLaravel,
  siLinux,
  siNeovim,
  siNestjs,
  siNextdotjs,
  siOpenjdk,
  siPhp,
  siPostgresql,
  siPython,
  siRabbitmq,
  siReact,
  siRedis,
  siRust,
  siSpringboot,
  siTauri,
  siTypescript,
  siVercel,
  type SimpleIcon,
} from "simple-icons";

/**
 * Real logos for the skills, from Simple Icons (CC0), as bare 24x24 SVG paths.
 * Only server components import this, so the path data is rendered into the
 * HTML and never ships in a client bundle.
 */

export interface SkillIcon {
  /** A single path on a 24x24 viewBox. */
  readonly path: string;
  /**
   * The brand colour, or `null` for near-black brands (Next.js, Hono's dark
   * variants…) that would vanish in dark mode — those draw in `currentColor`.
   */
  readonly color: string | null;
}

const BRANDS: Readonly<Record<string, SimpleIcon>> = {
  HTML: siHtml5,
  CSS: siCss,
  JavaScript: siJavascript,
  Angular: siAngular,
  Figma: siFigma,
  Vercel: siVercel,
  Bootstrap: siBootstrap,
  PHP: siPhp,
  Rust: siRust,
  TypeScript: siTypescript,
  Java: siOpenjdk,
  Python: siPython,
  Laravel: siLaravel,
  NestJS: siNestjs,
  "Spring Boot": siSpringboot,
  Hono: siHono,
  Tauri: siTauri,
  "Next.js": siNextdotjs,
  React: siReact,
  PostgreSQL: siPostgresql,
  Redis: siRedis,
  RabbitMQ: siRabbitmq,
  Docker: siDocker,
  Linux: siLinux,
  Jenkins: siJenkins,
  Git: siGit,
  Neovim: siNeovim,
};

/** WCAG relative luminance of a `RRGGBB` hex string, 0 (black) to 1 (white). */
export function luminance(hex: string): number {
  const channel = (offset: number) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

/** The logo for a skill, or `null` when there is none. */
export function skillIcon(name: string): SkillIcon | null {
  if (!Object.hasOwn(BRANDS, name)) return null;

  const brand = BRANDS[name] as SimpleIcon;
  return { path: brand.path, color: luminance(brand.hex) < 0.05 ? null : `#${brand.hex}` };
}
