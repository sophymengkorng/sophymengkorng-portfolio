export const siteConfig = {
  name: "Sophy Mengkorng — Frontend Developer",
  title: "Sophy Mengkorng — Frontend Developer & MIS Student",
  description:
    "Sophy Mengkorng is a frontend developer and Management Information Systems student at SETEC Institute, building thoughtful digital experiences with Next.js, Angular, Supabase and APIs.",
  /**
   * Canonical origin for metadata, the sitemap and JSON-LD. Falls back to
   * production, never localhost, so a build without the env var can't publish
   * canonicals that point crawlers at a dev server.
   */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://sophymengkorng-portfolio.vercel.app",
  shellPath: "~/sophy-mengkorng",
} as const;
