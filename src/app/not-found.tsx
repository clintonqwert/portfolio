import type { Metadata } from "next";
import Link from "next/link";

import { Section, SectionHeading } from "@/components/molecules/Section";

// The layout's tags are the home page's: its canonical, and "index, follow"
// beside the noindex Next.js adds. Neither is true of a page that isn't there.
export const metadata: Metadata = {
  alternates: { canonical: null },
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <Section hasDivider={false}>
      <SectionHeading as="h1">Page not found</SectionHeading>
      <p className="mt-3 max-w-[52ch] text-muted">
        There’s no page here. You’ll find the work on the{" "}
        <Link href="/" className="text-fg underline underline-offset-4">
          home page
        </Link>
        .
      </p>
    </Section>
  );
}
