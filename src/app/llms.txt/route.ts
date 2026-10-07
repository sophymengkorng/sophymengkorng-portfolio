import { buildLlmsTxt } from "@/modules/seo/seo";

/** Built once at build time from `content.ts`; see `buildLlmsTxt`. */
export const dynamic = "force-static";

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
