"use client";

import { useEffect, useRef, useState } from "react";

import { PlayPauseButton } from "@/components/atoms/PlayPauseButton";
import { media } from "@/lib/design-tokens";
import { savingData } from "@/lib/reader-preferences";

/** How much of it has to be on screen for it to play. */
const HALF = 0.5;

/**
 * A page pan on a phone or tablet, a work card's or a case study's tall
 * capture, played like the Riflessi recording: it runs on its own while at least half the card is
 * on screen, and a Pause button stops it (owner, 2026-12-05). It used to be
 * driven by the reader's scroll, which moved the page under the reader's
 * thumb whether they wanted it or not, with no way to hold a frame.
 *
 * The motion is CSS (work-shot-pan in shared/motion.css, on a card's
 * .work-shot__image or a tall capture's image in .shot__window). This wraps its
 * child in a relative box with the button, and sets data-pan on it:
 * "running" or "paused" while a pan is possible, "off" where it is not.
 * The reader's last word outranks every automatic play, so scrolling away
 * and back does not restart what they paused; leaving the screen always
 * pauses.
 *
 * Only below lg, with motion allowed and data not being saved. Elsewhere
 * there is no button, so the child shows as it would unwrapped: from lg the
 * pan is the hover's, and without motion or with Save-Data a card's page is
 * never fetched (PreviewLoader) and a tall capture shows whole rather than
 * through a window nobody can pan. The window itself is CSS, in the first
 * paint, so "off" is what takes it away again under Save-Data.
 *
 * "On screen" is at least half of it: the observer reports at the 0.5
 * crossing, and intersectionRatio says which side of it the card is on.
 * (isIntersecting is true for any overlap, so it would keep a pan running
 * at 40%.)
 */
export function ShotPan({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const choice = useRef<"play" | "pause" | null>(null);
  const inView = useRef(false);
  const [isAvailable, setIsAvailable] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const stacked = window.matchMedia(`${media.stacked} and (prefers-reduced-motion: no-preference)`);

    const update = () => {
      const canPan = stacked.matches && !savingData();
      setIsAvailable(canPan);
      const shouldRun = canPan && inView.current && choice.current !== "pause";
      setIsPlaying(shouldRun);
      el.dataset.pan = canPan ? (shouldRun ? "running" : "paused") : "off";
    };

    const view = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        inView.current = entry.intersectionRatio >= HALF;
        update();
      },
      { threshold: HALF },
    );
    view.observe(el);
    stacked.addEventListener("change", update);
    update();

    return () => {
      view.disconnect();
      stacked.removeEventListener("change", update);
    };
  }, []);

  function toggle() {
    const el = ref.current;
    if (!el) return;
    choice.current = isPlaying ? "pause" : "play";
    const shouldRun = !isPlaying && inView.current;
    setIsPlaying(shouldRun);
    el.dataset.pan = shouldRun ? "running" : "paused";
  }

  return (
    // data-pan="off" un-windows a tall capture where no pan is possible
    // (.shot__window in shot.css).
    <div ref={ref} className="shot-pan">
      {children}
      {/* Above the card's stretched link (z-10): a button inside the link
          would be invalid, and would swallow the click either way. */}
      {isAvailable ? (
        <PlayPauseButton
          isPlaying={isPlaying}
          onToggle={toggle}
          what="scroll"
          className="absolute bottom-3 right-3 z-10"
        />
      ) : null}
    </div>
  );
}
