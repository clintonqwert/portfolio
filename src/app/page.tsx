import { ContactBlock } from "@/components/organisms/ContactBlock";
import { LandingHero } from "@/components/organisms/LandingHero";
import { MoreLink } from "@/components/atoms/MoreLink";
import { Note } from "@/components/atoms/Note";
import { GapsSummary } from "@/components/organisms/GapsSummary";
import { PrincipleList } from "@/components/organisms/PrincipleList";
import { WorkGrid } from "@/components/organisms/WorkGrid";
import { ChapterBar } from "@/components/organisms/ChapterBar";
import { MobileProfile } from "@/components/organisms/MobileProfile";
import { DirectionList } from "@/components/organisms/DirectionList";
import { Chapter, type ChapterRef } from "@/components/organisms/Chapter";
import { JsonLd } from "@/components/atoms/JsonLd";
import { TrackRecord } from "@/components/organisms/TrackRecord";
import { WORK_PREVIEWS } from "@/lib/content/assets";
import {
  ROADMAP_TEASER,
  getFeaturedWork,
  getLandingPrinciples,
  getProofPoints,
} from "@/lib/content/landing";
import { getSkillMarquee, getTrackRecord } from "@/lib/content/practice";
import {
  AVAILABILITY,
  CONTACT,
  CONTACT_HREF,
  FACTS,
  HEADLINE,
  LEDE,
  PROOF_LINE,
  RESUME,
  getProfileSummary,
} from "@/lib/content/profile";
import { getDirection, getGaps } from "@/lib/content/roadmap";
import { buildPersonJsonLd } from "@/lib/seo";

/**
 * The landing page (v2, 2026-10-31): a document that scrolls, in the order a
 * hiring reader asks their questions. Who is this and can I check it (the
 * hero and its proof), what have they built (the work), how do they work,
 * where have they been, what's unfinished, and how do I reach them.
 *
 * It replaced the one-screen deck. Everything the deck showed is still one
 * click away on the page that owns it; the secondary figures moved there.
 */
export default async function HomePage() {
  const [points, work, principles, roles, direction, gaps, skills, profile] = await Promise.all([
    getProofPoints(),
    getFeaturedWork(),
    getLandingPrinciples(),
    getTrackRecord(),
    getDirection(),
    getGaps(),
    getSkillMarquee(),
    getProfileSummary(),
  ]);
  // What's still missing: the gaps not yet closed. Their fixes link to items
  // on /roadmap, so here they are named and costed, and the chapter's link
  // leads to the fixes (PRODUCT.md principle 4: the gaps are load-bearing).
  const unfixed = gaps.filter((gap) => gap.state !== "closed");

  const chapters: ChapterRef[] = [
    { id: "work", number: "01", title: "Selected work" },
    { id: "how-i-work", number: "02", title: "How I work" },
    { id: "experience", number: "03", title: "Experience" },
    { id: "next", number: "04", title: ROADMAP_TEASER.heading },
    { id: "contact", number: "05", title: "Start a conversation" },
  ];
  const [workRef, practiceRef, experienceRef, nextRef, contactRef] = chapters as [
    ChapterRef,
    ChapterRef,
    ChapterRef,
    ChapterRef,
    ChapterRef,
  ];

  return (
    <article>
      <JsonLd data={buildPersonJsonLd()} />
      <ChapterBar kicker="Overview" chapters={chapters} />

      <LandingHero
        headline={HEADLINE}
        lede={LEDE}
        proofLine={PROOF_LINE}
        points={points}
        skills={skills}
        resume={RESUME}
        workId={workRef.id}
        profile={<MobileProfile profile={profile} />}
      />

      <Chapter
        {...workRef}
        wide={
          <WorkGrid
            items={work.map((item) => ({
              work: item,
              preview: item.preview ? WORK_PREVIEWS[item.preview] : undefined,
            }))}
          />
        }
      >
        {null}
      </Chapter>

      <Chapter {...practiceRef}>
        <PrincipleList principles={principles} />
      </Chapter>

      <Chapter {...experienceRef}>
        <TrackRecord roles={roles} isCompact />
        <MoreLink href="/history" className="mt-8">
          See the full history
        </MoreLink>
      </Chapter>

      <Chapter {...nextRef}>
        <Note variant="lead">{ROADMAP_TEASER.text}</Note>
        <div className="mt-8">
          <DirectionList stages={direction} />
        </div>
        {unfixed.length > 0 ? <GapsSummary gaps={unfixed} /> : null}
        <MoreLink href="/roadmap" className="mt-8">
          See the roadmap
        </MoreLink>
      </Chapter>

      <Chapter {...contactRef} tone="ink">
        <ContactBlock
          availability={AVAILABILITY}
          facts={FACTS.slice(1)}
          email={{ href: CONTACT_HREF.email, label: "Email Clinton" }}
          resume={RESUME}
          links={[
            { label: "LinkedIn", href: CONTACT_HREF.linkedin },
            { label: "GitHub", href: CONTACT_HREF.github },
            { label: CONTACT.studio, href: CONTACT_HREF.studio },
          ]}
        />
      </Chapter>
    </article>
  );
}
