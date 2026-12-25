"use client";

import { useEffect, useRef, useState } from "react";

import type { ChapterRef } from "@/components/organisms/Chapter";

/**
 * Where you are in a long page: the chapter you are reading, its number out of
 * the total, and a hairline that fills as the page is read.
 *
 * Desktop only. There the rail cannot list a page's chapters, and <main> is
 * the scroller, so a sticky bar at its top holds still. Below lg the site's own
 * sticky bar already occupies that edge, and a second one would stack on it.
 *
 * The progress line is CSS — a scroll timeline — so the only script is one
 * IntersectionObserver deciding which chapter crosses the reading line.
 */
export function ChapterBar({
  index,
  kicker,
  chapters,
}: {
  index?: string;
  kicker: string;
  chapters: ChapterRef[];
}) {
  const [current, setCurrent] = useState(-1);
  const inBand = useRef(new Set<string>());

  useEffect(() => {
    const band = inBand.current;
    const order = chapters.map((c) => c.id);
    const els = order
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;

    // A thin band a fifth of the way down the viewport: a chapter is current
    // once its top has risen into the reading area, not when it first peeks
    // in at the bottom. Chapters are contiguous, so exactly one crosses it —
    // except in the hero, where none do and the bar stays away.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) band.add(e.target.id);
          else band.delete(e.target.id);
        }
        const hit = order.findIndex((id) => band.has(id));
        setCurrent(hit);
      },
      { rootMargin: "-20% 0px -79% 0px", threshold: 0 },
    );
    els.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      band.clear();
    };
  }, [chapters]);

  const chapter = current >= 0 ? chapters[current] : undefined;

  return (
    <div aria-hidden="true" className="chapter-bar">
      <div className="chapter-bar__panel" data-visible={chapter ? "true" : "false"}>
        <div className="sheet chapter-bar__row">
          <span className="label chapter-bar__kicker">
            {index ? (
              <span className="chip meta index-chip">{index}</span>
            ) : null}
            <span className="display-hero chapter-bar__kicker-text">{kicker}</span>
          </span>

          {chapter ? (
            <span className="chapter-bar__current">
              <span key={chapter.number} className="meta chapter-bar__tick chapter-bar__count">
                {chapter.number} / {String(chapters.length).padStart(2, "0")}
              </span>
              <span key={chapter.id} className="chapter-bar__tick chapter-bar__title">
                {chapter.title}
              </span>
            </span>
          ) : null}

          {/* Not focusable: the bar is aria-hidden, so a tab stop inside it
              would land on nothing a screen reader could name. The rail,
              the breadcrumb and the page's own close already go everywhere
              this could. */}
          <a
            href="#top"
            tabIndex={-1}
            className="meta fade-colors chapter-bar__top"
          >
            Top ↑
          </a>
        </div>
        <div className="chapter-bar__progress" />
      </div>
    </div>
  );
}
