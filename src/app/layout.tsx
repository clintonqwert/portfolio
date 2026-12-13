import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

import "./globals.css";

import { SiteRail } from "@/components/organisms/SiteRail";
import { ThemeScript } from "@/components/atoms/ThemeScript";
import { getNavLinks } from "@/lib/content/navigation";
import { getProfileSummary } from "@/lib/content/profile";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, buildMetadata } from "@/lib/seo";

/*
  Archivo as a variable font with its width axis, not four static weights.
  The display face in the reference design is wide and blocky — squared bowls,
  flat terminals — which `wdth` reaches without shipping a second family.
  (The resume pipeline in profile/ keeps its own static TTFs: Chrome embeds
  variable fonts as Type3 in a PDF, which does not extract. That is a print
  problem only and does not apply here.)
*/
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...buildMetadata({
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    path: "/",
  }),
  robots: { index: true, follow: true },
  // The brand sheet's marks (public/brand). The tab icon is the <CR> badge,
  // WebP as the owner asked — set here because the file convention takes
  // only .ico/.jpg/.png/.svg. The home-screen icon is the negative-space CR
  // mark, square and opaque, and PNG because iOS reads no other format.
  icons: {
    icon: [{ url: "/brand/cr-badge.webp", type: "image/webp", sizes: "96x96" }],
    apple: [{ url: "/brand/apple-touch-icon.png", type: "image/png", sizes: "180x180" }],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [navLinks, profile] = await Promise.all([getNavLinks(), getProfileSummary()]);

  return (
    // suppressHydrationWarning: ThemeScript sets data-theme before React runs,
    // so the server-rendered <html> deliberately differs from the client's.
    <html lang="en" className={`${archivo.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      {/*
        At desktop widths the document itself does not scroll: <main> takes
        the scroll instead, so the rail stays put beside every page. Below lg
        the page scrolls normally. (lg:overflow-hidden made the old one-screen
        deck viewport-fit; every page scrolls in <main> now.) Without <main>'s
        scroll a case study on a 1280px laptop had nowhere to go but sideways,
        307px past the edge of the page.
      */}
      <body className="min-h-dvh bg-surface antialiased lg:h-dvh lg:overflow-hidden">
        <a
          href="#main"
          className="sr-only rounded-md bg-fg px-4 py-2 text-surface focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[var(--z-skip)]"
        >
          Skip to content
        </a>

        <SiteRail links={navLinks} profile={profile} />

        {/* The rail's own border-r frames the left edge; this is its mirror
            on the right, so the whole >=1024px viewport reads as one ruled
            page. Below that the rail itself is hidden, so this hides too. */}
        <div aria-hidden="true" className="frame-line hidden lg:block" />

        <div className="lg:h-dvh lg:pl-[236px]">
          <main id="main" className="lg:h-full lg:overflow-y-auto">
            {/* The first 64px of the page, with no height of its own (the
                negative margin cancels it): the scroll cue leaves once this
                has left the screen, so "scrolling has started" means the same
                64px on every page, whatever sits above the hero. */}
            <span
              id="scroll-sentinel"
              aria-hidden="true"
              className="pointer-events-none block h-16 -mb-16"
            />
            {children}
          </main>
        </div>

        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
