import Link from "next/link";

import { Section, SectionHeading } from "@/components/molecules/Section";

export default function NotFound() {
  return (
    <Section hasDivider={false}>
      <SectionHeading as="h1">Page not found</SectionHeading>
      <p className="mt-3 max-w-[52ch] text-muted">
        There’s no page here. You’ll find the work on the{" "}
        <Link href="/" className="text-ink underline underline-offset-4">
          home page
        </Link>
        .
      </p>
    </Section>
  );
}
