import Link from "next/link";

import { ScrollCue } from "@/components/atoms/ScrollCue";
import { cn } from "@/lib/utils";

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
    <section id="top" aria-labelledby="page-title" className={cn("hero", media ? "hero-fit" : "")}>
      {/* pt-10 with no centring below lg: every page's first line sits 40px
          under the bar on a phone or a tablet, the same on every page
          (owner, 2026-12-05). From lg the argument centres, as before. */}
      <div className="sheet flex flex-1 flex-col pb-6 pt-10 lg:pb-8 lg:pt-8">
        {/* Desktop only: below lg the bar's second line is the breadcrumb. */}
        <nav aria-label="Breadcrumb" className="enter hidden lg:block">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 label text-faint">
            {trail.map((crumb, i) => {
              const isLast = i === trail.length - 1;
              return (
                <li key={crumb.label} className="flex items-center gap-2">
                  {crumb.href && !isLast ? (
                    <Link
                      href={crumb.href}
                      className="py-1.5 text-fg no-underline underline-offset-[3px] hover:underline"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current={isLast ? "page" : undefined} className="py-1.5">
                      {crumb.label}
                    </span>
                  )}
                  {!isLast ? <span aria-hidden="true">/</span> : null}
                </li>
              );
            })}
          </ol>
        </nav>

        {/* my-auto centres the argument in whatever height the viewport
            leaves, so a tall window gets air above and below rather than a
            headline pinned to the top and a gap at the bottom. */}
        <div
          className={cn(
            "hero-grid grid gap-x-12 gap-y-10 lg:my-auto lg:pt-12",
            media ? "xl:grid-cols-12 xl:items-center" : "",
          )}
        >
          <div className={media ? "xl:col-span-6" : "max-w-[64rem]"}>
            <p
              className="enter flex items-center gap-2.5 label text-fg"
              style={{ "--i": 1 } as React.CSSProperties}
            >
              {index ? (
                <span className="chip meta px-1.5 py-0.5 leading-none">{index}</span>
              ) : null}
              <span className="display-hero tracking-[0.08em]">{kicker}</span>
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
              // The rem minimum grows with the reader's default font; 10vw caps it,
              // or one long word runs off a phone's side. No cap at 16px from 320px.
              className={cn(
                "display-hero hero-title mt-5 text-fg",
                media
                  ? "text-[clamp(min(2rem,10vw),3.4vw,3.4rem)] tabland:text-[clamp(1.5rem,2.6vw,2rem)]"
                  : "max-w-[24ch] text-[clamp(2.25rem,4.4vw,4.25rem)]",
              )}
            >
              {title.split(" ").map((word, i, words) => (
                <span key={i}>
                  <span
                    aria-hidden="true"
                    className="hero-word"
                    style={{ "--w": i } as React.CSSProperties}
                  >
                    {word}
                    {i === words.length - 1 && !/[.!?]$/.test(word) ? "." : null}
                  </span>
                  {i < words.length - 1 ? " " : null}
                </span>
              ))}
            </h1>

            {lede ? (
              <p
                className={cn(
                  "enter mt-6 max-w-[56ch] text-lg leading-relaxed text-muted lg:text-xl lg:leading-relaxed",
                  // Beside a shot on a tablet on its side, the lede has half
                  // the width (.hero-fit, article.css), so it steps down too.
                  media ? "tabland:mt-4 tabland:text-base" : "",
                )}
                style={{ "--i": 2 } as React.CSSProperties}
              >
                {lede}
              </p>
            ) : null}
          </div>

          {/* .hero-media: on a tablet the hero is one screen tall and the
              shot takes the height that is left (article.css, .hero-fit). */}
          {media ? <div className="hero-media xl:col-span-6">{media}</div> : null}

          {specs.length > 0 ? (
            <dl
              className={cn("titleblock enter", media ? "xl:col-span-12" : "")}
              style={{ "--i": 3 } as React.CSSProperties}
            >
              {specs.map((spec) => (
                <div key={spec.label}>
                  <dt className="label text-faint">{spec.label}</dt>
                  <dd className="mt-1.5 text-sm leading-snug text-fg [overflow-wrap:break-word]">
                    {spec.href ? (
                      <a
                        href={spec.href}
                        className="underline decoration-1 underline-offset-[3px] hover:decoration-2"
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
