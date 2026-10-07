export const siteConfig = {
  name: "Somonor Hong — CacheWraith",
  title: "Somonor Hong — Software Engineer",
  description:
    "Junior Backend Developer building backend systems with Laravel, NestJS, and Spring Boot, and shipping full-stack side projects with Next.js, React, RabbitMQ, and Postgres.",
  /**
   * Canonical origin for metadata, the sitemap and JSON-LD. Falls back to
   * production, never localhost, so a build without the env var can't publish
   * canonicals that point crawlers at a dev server.
   */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.cachewraith.com",
  shellPath: "~/somonor-hong",
} as const;
