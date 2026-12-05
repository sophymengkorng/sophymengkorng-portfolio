import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { siteConfig } from "@/config/site";
import { IDENTITY } from "@/modules/portfolio/content";
import { buildJsonLd, HOME_TITLE, KEYWORDS, SEO_DESCRIPTION, serializeJsonLd } from "@/modules/seo/seo";
import { THEME_BOOT_SCRIPT } from "@/modules/theme/theme";
import "@/styles/globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

/** One emphasised phrase per heading, in italic. */
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  variable: "--font-serif-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: HOME_TITLE, template: `%s | ${IDENTITY.name}` },
  description: SEO_DESCRIPTION,
  applicationName: siteConfig.name,
  keywords: [...KEYWORDS],
  authors: [{ name: IDENTITY.name, url: siteConfig.url }],
  creator: IDENTITY.name,
  publisher: IDENTITY.name,
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: {
    title: HOME_TITLE,
    description: SEO_DESCRIPTION,
    url: "/",
    siteName: siteConfig.name,
    locale: "en_US",
    type: "profile",
    firstName: "Somonor",
    lastName: "Hong",
    username: "cachewraith",
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: SEO_DESCRIPTION,
    creator: "@cachewraith",
  },
  // Search Console / Bing Webmaster ownership tokens, set per deployment.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : undefined,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafaf8" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0d10" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // `data-theme` is written by the boot script before React hydrates, so the
    // attribute legitimately differs from the server's HTML.
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} ${instrumentSerif.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Runs before the body paints: sets day or night with no flash. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        {/* Who this site is about, for search engines and AI answer engines. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildJsonLd()) }}
        />
      </head>
      {/*
        Browser extensions (password managers, Grammarly, dark-mode tools) stamp
        attributes onto <body> before React hydrates, which reads as a mismatch.
        This suppresses the warning for this element's own attributes and text
        only — one level deep — so real mismatches inside the tree still surface.
      */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
