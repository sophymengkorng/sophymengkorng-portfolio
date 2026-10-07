import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/**
 * Everything is public. AI crawlers are named explicitly so answer engines
 * (ChatGPT, Claude, Perplexity, Gemini) can cite the portfolio — that is the
 * GEO half of the setup, alongside the JSON-LD and `/llms.txt`.
 */
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: AI_CRAWLERS, allow: "/" },
    ],
    sitemap: new URL("/sitemap.xml", siteConfig.url).toString(),
  };
}
