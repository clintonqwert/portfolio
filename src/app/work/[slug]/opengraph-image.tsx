import { notFound } from "next/navigation";

import { CARD_SIZE, renderStoryCard } from "@/app/_components/share-card";
import { WORK_IMAGES } from "@/lib/content/assets";
import { NAME } from "@/lib/content/profile";
import { getCaseStudy, getCaseStudySlugs } from "@/lib/content/work";

export const alt = `A case study by ${NAME}`;
export const size = CARD_SIZE;
export const contentType = "image/png";

/** Prerendered like the pages: the card reads public/, which only the build has. */
export async function generateStaticParams() {
  const slugs = await getCaseStudySlugs();
  return slugs.map((slug) => ({ slug }));
}

/** A case study's share card. */
export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = await getCaseStudy(slug);
  if (!study) notFound();

  const image = WORK_IMAGES[slug];
  return renderStoryCard({
    name: study.name,
    headline: study.headline,
    shot: image && !image.isPlaceholder ? image.src : undefined,
  });
}
