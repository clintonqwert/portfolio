import Link from "next/link";

import { ScrollCue } from "@/components/atoms/ScrollCue";
import { cn, withFullStop } from "@/lib/utils";

/** One cell of the title block. */
export interface Spec {
  label: string;
  value: string;
  /** Makes the value a link — a live site, a repository. */
  href?: string;
}

/**
 * The first viewport of every page off the overview.
 *
 * Answers three things before any scrolling: what this is (kicker and
 * headline), the argument it makes (lede), and how to check it (the title
 * block — period, role, and the live site and source to verify against). The
 * kicker carries the ink index chip the rail numbers the page with, so it
 * reads as that page opened up rather than as somewhere new.
 *
 * `media` takes the right-hand half from xl up; below that it drops under the
 * text. Without it the headline gets the width instead.
 */
export function PageHero({
  trail,
  index,
  kicker,
  title,
  lede,
  specs,
  media,
  next,
  cueLabel,
}: {
  /** Breadcrumb above the kicker. The last entry is this page. */
  trail: { label: string; href?: string }[];
  /** The rail's index for this page, e.g. "02". */
  index?: string;
  kicker: string;
  title: string;
  lede?: string;
  specs: Spec[];
  media?: React.ReactNode;
  /** Id of the first section below the hero. The scroll cue links to it. */
  next: string;
  cueLabel: string;
}) {
  return (
    <section id="top" aria-labelledby="page-title" className={cn("hero", media ? "page-hero--with-media" : "page-hero--text-only")}>
      <div className="sheet hero-sheet">
        {/* Desktop only: below lg the bar's second line is the breadcrumb. */}
        <nav aria-label="Breadcrumb" className="enter page-hero__crumbs">
          <ol className="label page-hero__crumb-list">
            {trail.map((crumb, i) => {
              const isLast = i === trail.length - 1;
              return (
                <li key={crumb.label} className="page-hero__crumb">
                  {crumb.href && !isLast ? (
                    <Link
                      href={crumb.href}
                      className="page-hero__crumb-text page-hero__crumb-link"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current={isLast ? "page" : undefined} className="page-hero__crumb-text">
                      {crumb.label}
                    </span>
                  )}
                  {!isLast ? <span aria-hidden="true">/</span> : null}
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="page-hero__grid">
          <div className="page-hero__intro">
            <p
              className="enter label page-hero__kicker"
              style={{ "--i": 1 } as React.CSSProperties}
            >
              {index ? (
                <span className="chip meta index-chip">{index}</span>
              ) : null}
              <span className="display-hero page-hero__kicker-text">{kicker}</span>
            </p>

            {/* One span per word, so each can rise a beat after the last
                (.hero-word). The heading is named from the plain title, so
                assistive tech reads the sentence, not a list of words.
                Every title ends on a full stop, as the name and the
                overview's headline do: the site's one piece of punctuation
                as identity (owner, 2026-12-05). It is drawn, not in the
                content, so a title's own text and search snippets are
                unchanged. */}
            <h1
              id="page-title"
              aria-label={title}
              className="display-hero page-hero__title"
            >
              {withFullStop(title).split(" ").map((word, i, words) => (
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

            {lede ? (
              <p
                className="enter page-hero__lede"
                style={{ "--i": 2 } as React.CSSProperties}
              >
                {lede}
              </p>
            ) : null}
          </div>

          {/* On a tablet the hero is one screen tall and the shot takes the
              height that is left (page-hero.css). */}
          {media ? <div className="page-hero__media">{media}</div> : null}

          {specs.length > 0 ? (
            <dl
              className="titleblock enter page-hero__specs"
              style={{ "--i": 3 } as React.CSSProperties}
            >
              {specs.map((spec) => (
                <div key={spec.label}>
                  <dt className="label page-hero__spec-label">{spec.label}</dt>
                  <dd className="page-hero__spec-value">
                    {spec.href ? (
                      <a
                        href={spec.href}
                        className="text-link"
                      >
                        <Breakable text={spec.value} />
                        <span aria-hidden="true">&nbsp;↗</span>
                      </a>
                    ) : (
                      spec.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        {/* Last in the hero's flow, under the headline's first letter, and
            sticky to the screen's foot (.scroll-cue): when the content
            runs past the fold it holds at the bottom of the screen rather
            than following the content out of sight. */}
        <ScrollCue target={next} label={cueLabel} />
      </div>
    </section>
  );
}

/**
 * A URL that may wrap only after a slash or a dot, so a narrow cell breaks
 * "riflessiautocare." + "vercel.app" rather than "riflessiautocare.vercel.a"
 * + "pp".
 */
function Breakable({ text }: { text: string }) {
  const parts = text.split(/(?<=[/.])/);
  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 ? <wbr /> : null}
        </span>
      ))}
    </>
  );
}
