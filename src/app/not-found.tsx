import type { Metadata } from "next";
import Link from "next/link";

import { Note } from "@/components/atoms/Note";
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
      <Note variant="message" className="mt-3">
        There’s no page here. You’ll find the work on the{" "}
        <Link href="/">
          home page
        </Link>
        .
      </Note>
    </Section>
  );
}
