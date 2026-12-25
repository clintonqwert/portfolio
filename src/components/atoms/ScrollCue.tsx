"use client";

import { useEffect, useRef, useState } from "react";

import { media } from "@/lib/design-tokens";

/** Where the page starts on the screen: under the sticky bar on a phone, at the top at desktop. */
const getPageStart = (sentinel: HTMLElement) =>
  Math.max(0, Math.round(sentinel.getBoundingClientRect().top + window.scrollY));

/**
 * Whether the cue would cover the end of the content before it, with the page at
 * its top. Worked out from where things rest rather than read off the cue, so a
 * page reloaded halfway down gets the same answer. Offsets, not the cue's own
 * box: its entrance and its fade both move that.
 */
function isOverContent(cue: HTMLElement, sentinel: HTMLElement): boolean {
  const content = cue.previousElementSibling;
  const link = cue.querySelector("a");
  // On a phone the cue isn't drawn, so there is nothing to work out.
  if (!content || !link || cue.offsetHeight === 0) return false;
  const contentEnd =
    getPageStart(sentinel) + content.getBoundingClientRect().bottom - sentinel.getBoundingClientRect().top;
  const foot = window.innerHeight - parseFloat(getComputedStyle(cue).bottom);
  const cueTop = foot - cue.offsetHeight + link.offsetTop;
  // Half a pixel of rounding is not an overlap.
  return contentEnd > cueTop + 1;
}

/**
 * "There is more below", for a hero that fills its viewport and so reads as a
 * finished page: a thread with dots dropping down it (scroll-cue.css).
 *
 * A real link to the first chapter, so it is also the keyboard's way down. The
 * loop is CSS; this only decides when the cue has done its job: once the
 * reader has started scrolling — the layout's sentinel, the page's first
 * 64px, has left the viewport — and it comes back if they return to the top.
 * The sentinel was 64px into the hero until the landing page put a profile
 * above the hero on phones, where it took 400px of scrolling to leave.
 * IntersectionObserver rather than a scroll listener: no per-frame work, and
 * it follows whichever element is doing the scrolling (<main> at desktop, the
 * document below it).
 */
export function ScrollCue({
  target,
  label,
  shouldAvoidContent = false,
}: {
  target: string;
  label: string;
  /**
   * Stay away where the hero runs past the screen and the cue would sit on it.
   * Without this it holds over the content, on its own square of paper.
   */
  shouldAvoidContent?: boolean;
}) {
  const [hasScrolled, setHasScrolled] = useState(false);
  const [isCovering, setIsCovering] = useState(false);
  const cueRef = useRef<HTMLDivElement>(null);
  const isAway = hasScrolled || isCovering;

  useEffect(() => {
    const el = document.getElementById("scroll-sentinel");
    if (!el) return;
    let observer: IntersectionObserver | undefined;
    const watch = () => {
      observer?.disconnect();
      // The root's top moves down to where the page starts, so the sentinel
      // leaves after the same 64px of scrolling either way rather than 64px
      // plus the bar.
      const start = getPageStart(el);
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry) setHasScrolled(!entry.isIntersecting);
        },
        { rootMargin: `-${start}px 0px 0px 0px` },
      );
      observer.observe(el);
    };
    watch();
    // Crossing lg moves where the page starts (the phone's bar comes or
    // goes), so a rotated tablet or a resized window measures it again; once
    // at mount kept a stale offset (review of #32, P2-2).
    const stacked = window.matchMedia(media.stacked);
    stacked.addEventListener("change", watch);
    return () => {
      stacked.removeEventListener("change", watch);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    const cue = cueRef.current;
    const sentinel = document.getElementById("scroll-sentinel");
    if (!shouldAvoidContent || !cue?.previousElementSibling || !sentinel) return;
    const measure = () => setIsCovering(isOverContent(cue, sentinel));
    // The content's size covers the fonts, the width and a change of motion
    // setting, and reports once on its own; the window's height is not in it.
    const content = new ResizeObserver(measure);
    content.observe(cue.previousElementSibling);
    window.addEventListener("resize", measure);
    return () => {
      content.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [shouldAvoidContent]);

  return (
    <>
      {/* Last in the hero's flow and sticky to the screen's foot (see
          scroll-cue.css): on the first screen of every page, in the same
          place, however long the hero runs. Unstuck, it followed the content,
          and on a phone that put it below the fold.
          The entrance runs on this wrapper, not the link: an animation holding
          `transform` and `opacity` would stop the link's own fade-out transition. */}
      <div
        ref={cueRef}
        aria-hidden={isAway}
        className="enter scroll-cue"
        style={{ "--i": 5 } as React.CSSProperties}
      >
        <a
          href={`#${target}`}
          aria-label={label}
          tabIndex={isAway ? -1 : undefined}
          data-away={isAway}
          onClick={(event) => {
            const el = document.getElementById(target);
            if (!el) return;
            event.preventDefault();
            const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            el.scrollIntoView({ behavior: isStill ? "auto" : "smooth", block: "start" });
            history.replaceState(null, "", `#${target}`);
          }}
          className="scroll-cue__link"
        >
          <span className="scroll-cue__thread" aria-hidden="true">
            <span className="scroll-cue__dot" />
            <span className="scroll-cue__dot scroll-cue__drop" />
            <span
              className="scroll-cue__dot scroll-cue__drop"
              style={{ "--delay": "0.92s" } as React.CSSProperties}
            />
          </span>
          <span className="label scroll-cue__label">Scroll</span>
        </a>
      </div>
    </>
  );
}
