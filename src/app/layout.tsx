import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

import "./globals.css";

import { SiteShell } from "@/components/organisms/SiteShell";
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
      <body className="site-shell">
        <SiteShell links={navLinks} profile={profile}>
          {children}
        </SiteShell>

        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
