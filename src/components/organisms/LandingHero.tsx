import Link from "next/link";

import { SkillMarquee } from "@/components/organisms/SkillMarquee";
import { ResumeButton } from "@/components/atoms/ResumeButton";
import { ScrollCue } from "@/components/atoms/ScrollCue";
import type { ProofPoint } from "@/types/content";
import { EASE } from "@/components/atoms/recipes";

/**
 * The landing's first screen: who this is, what they do, the proof, and the
 * two things a reader came to do — see the work, or take the résumé.
 *
 * Built from the secondary pages' hero parts (.hero, .sheet, the per-word
 * rise, .titleblock, the scroll cue) so the two read as one system. Set in
 * capitals like every page's hero title (owner, 2026-12-05; PRODUCT.md
 * principle 3), so every page's first line speaks in one voice.
 *
 * The accent appears twice here: the résumé, the site's one call to act,
 * and the one key figure (PRODUCT.md principle 5).
 */
export function LandingHero({
  headline,
  lede,
  proofLine,
  points,
  skills,
  resume,
  workId,
  profile,
}: {
  /** Below lg, the profile card that opens the page (MobileProfile). */
  profile?: React.ReactNode;
  headline: string;
  lede: string;
  proofLine: string;
  points: ProofPoint[];
  /** The stack, as the strip of marks that closes the first screen. */
  skills: string[];
  resume: { href: string; size: string };
  /** The section the primary action and the scroll cue lead to. */
  workId: string;
}) {
  return (
    <section id="top" aria-labelledby="page-title" className="hero">
      {/* pt-10 with no centring below lg: every page's first line sits 40px
          under the bar on a phone or a tablet, the overview's portrait and a
          case study's kicker alike (owner, 2026-12-05). From lg the argument
          centres in the height it has, as before. */}
      <div className="sheet flex flex-1 flex-col pb-6 pt-10 lg:pb-8 lg:pt-8 lg:short:pb-5 lg:short:pt-5">
        <div className="flex flex-col lg:my-auto lg:pt-12 lg:short:pt-2">
          {/* Below lg: the profile, then the skills strip as its rule (the
              strip is ordered up to it), then the headline. */}
          {profile ? <div className="order-first lg:hidden">{profile}</div> : null}
          {/* One span per word, so each can rise a beat after the last. The
              heading is named from the plain text, so assistive tech reads the
              sentence, not a list of words. */}
          <h1
            id="page-title"
            aria-label={headline}
            // The rem minimum grows with the reader's default font; 11.25vw caps it,
            // or one long word runs off a phone's side. No cap at 16px from 320px.
            className="display-hero max-w-[22ch] text-[clamp(min(2.25rem,11.25vw),4.8vw,4.5rem)] uppercase leading-[1.02] text-fg"
          >
            {headline.split(" ").map((word, i, words) => (
              <span key={i}>
                <span
                  aria-hidden="true"
                  className="hero-word"
                  style={{ "--w": i } as React.CSSProperties}
                >
                  {word}
                </span>
                {i < words.length - 1 ? " " : null}
              </span>
            ))}
          </h1>
          <p
            className="enter mt-6 max-w-[52ch] text-lg lg:short:mt-4 leading-relaxed text-fg lg:text-xl lg:leading-relaxed"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            {lede}
          </p>
          <p
            className="enter mt-3 max-w-[64ch] text-base leading-relaxed text-muted"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            {proofLine}
          </p>

          <div
            className="enter mt-8 flex flex-wrap gap-3 lg:short:mt-6"
            style={{ "--i": 3 } as React.CSSProperties}
          >
            {/* The résumé is the accent, as everywhere on the site (owner,
                2026-12-05), so the way to the work beside it is outlined:
                the two actions of this pair never both shout.
                Below lg, when the profile above the hero is given, it
                carries the résumé, so the page offers it once; without one
                this button is the résumé on every screen. */}
            <ResumeButton
              href={resume.href}
              size="large"
              gap="wider"
              className={profile ? "hidden lg:flex" : undefined}
            >
              Download résumé
              <span>PDF, {resume.size}</span>
            </ResumeButton>
            <a
              href={`#${workId}`}
              className={`inline-flex items-center gap-2 border border-line px-5 py-3 font-mono text-sm text-fg no-underline transition-colors ${EASE} hover:border-fg`}
            >
              View selected work
              <span aria-hidden="true">↓</span>
            </a>
          </div>

          {/* The proof strip: one claim per capability, each opening the page
              that owns the fact. */}
          <dl
            className="titleblock enter mt-12 lg:short:mt-7"
            style={{ "--i": 4 } as React.CSSProperties}
          >
            {points.map((point) => (
              <div key={point.label}>
                <dt className="label text-faint">{point.label}</dt>
                <dd className="mt-2">
                  {point.href ? (
                    <Link
                      href={point.href}
                      className="group block text-sm leading-snug text-fg no-underline"
                    >
                      {point.figure ? (
                        <span className="figure-value block text-[2rem] text-accent">{point.figure}</span>
                      ) : null}
                      <span className={`transition-colors ${EASE} group-hover:text-accent`}>
                        {point.figure ? " " : null}
                        {point.claim}
                      </span>
                      {point.note ? (
                        <span className="mt-1.5 block meta text-faint">{point.note}</span>
                      ) : null}
                    </Link>
                  ) : (
                    <span className="block text-sm leading-snug text-fg">{point.claim}</span>
                  )}
                  {/* A claim that rests on several things links each one. */}
                  {point.sources ? (
                    <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 meta">
                      {point.sources.map((source) => (
                        <li key={source.href}>
                          <a
                            href={source.href}
                            className={`inline-block py-1 text-fg underline decoration-1 underline-offset-[3px] transition-colors ${EASE} hover:text-accent`}
                          >
                            {source.label}
                            <span aria-hidden="true"> ↗</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>

          {/* The stack, under the proof: a reader scanning for their own
              stack's names finds them on the first screen, before the work.
              In the hero's flow, above the scroll cue. */}
          {/* Below lg it is ordered up to sit under the profile, as the rule
              between the profile and the headline (owner, 2026-12-05). One
              strip, moved by order rather than drawn twice: its marks are
              ids, and a second copy would duplicate every one. Order changes
              only where it is drawn; it stays last in the reading order. */}
          <div
            className="enter -order-1 mb-10 mt-7 border-y border-line lg:order-none lg:mb-0 lg:mt-8 lg:short:mt-6"
            style={{ "--i": 5 } as React.CSSProperties}
          >
            <SkillMarquee skills={skills} />
          </div>
        </div>
        <ScrollCue target={workId} label="Scroll to the selected work" />
      </div>
    </section>
  );
}
