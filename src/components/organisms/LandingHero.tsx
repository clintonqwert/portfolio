import Link from "next/link";

import { SkillMarquee } from "@/components/organisms/SkillMarquee";
import { ResumeButton } from "@/components/atoms/ResumeButton";
import { ScrollCue } from "@/components/atoms/ScrollCue";
import type { ProofPoint } from "@/types/content";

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
      <div className="sheet hero-sheet landing-hero__sheet">
        <div className="landing-hero__content">
          {/* Below lg: the profile, then the skills strip as its rule (the
              strip is ordered up to it), then the headline. */}
          {profile ? <div className="landing-hero__profile">{profile}</div> : null}
          {/* One span per word, so each can rise a beat after the last. The
              heading is named from the plain text, so assistive tech reads the
              sentence, not a list of words. */}
          <h1
            id="page-title"
            aria-label={headline}
            className="display-hero landing-hero__title"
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
            className="enter landing-hero__lede"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            {lede}
          </p>
          <p
            className="enter body-relaxed landing-hero__proof-line"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            {proofLine}
          </p>

          <div
            className="enter landing-hero__actions"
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
              className={profile ? "landing-hero__resume" : undefined}
            >
              Download résumé
              <span>PDF, {resume.size}</span>
            </ResumeButton>
            <a
              href={`#${workId}`}
              className="fade-colors landing-hero__work-link"
            >
              View selected work
              <span aria-hidden="true">↓</span>
            </a>
          </div>

          {/* The proof strip: one claim per capability, each opening the page
              that owns the fact. */}
          <dl
            className="titleblock enter landing-hero__points"
            style={{ "--i": 4 } as React.CSSProperties}
          >
            {points.map((point) => (
              <div key={point.label}>
                <dt className="label landing-hero__point-label">{point.label}</dt>
                <dd className="landing-hero__point-value">
                  {point.href ? (
                    <Link
                      href={point.href}
                      className="landing-hero__point-link"
                    >
                      {point.figure ? (
                        <span className="figure-value landing-hero__figure">{point.figure}</span>
                      ) : null}
                      <span className="fade-colors landing-hero__claim">
                        {point.figure ? " " : null}
                        {point.claim}
                      </span>
                      {point.note ? (
                        <span className="meta landing-hero__note">{point.note}</span>
                      ) : null}
                    </Link>
                  ) : (
                    <span className="landing-hero__point-text">{point.claim}</span>
                  )}
                  {/* A claim that rests on several things links each one. */}
                  {point.sources ? (
                    <ul className="meta landing-hero__sources">
                      {point.sources.map((source) => (
                        <li key={source.href}>
                          <a
                            href={source.href}
                            className="fade-colors landing-hero__source"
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
            className="enter landing-hero__skills"
            style={{ "--i": 5 } as React.CSSProperties}
          >
            <SkillMarquee skills={skills} />
          </div>
        </div>
        <ScrollCue target={workId} label="Scroll to the selected work" shouldAvoidContent />
      </div>
    </section>
  );
}
