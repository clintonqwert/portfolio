"use client";

import { useEffect, useRef, useState } from "react";

import { PlayPauseButton } from "@/components/shared/play-pause-button";
import { media } from "@/lib/design-tokens";
import { savingData } from "@/lib/reader-preferences";

/**
 * A work card's page pan on a phone or tablet, played like the Riflessi
 * recording beside it: it runs on its own while at least half the card is
 * on screen, and a Pause button stops it (owner, 2026-12-05). It used to be
 * driven by the reader's scroll, which moved the page under the reader's
 * thumb whether they wanted it or not, with no way to hold a frame.
 *
 * The motion is CSS (.work-shot-image, work-shot-pan in globals.css); this
 * sets data-pan to "running" or "paused" on the wrapper. The reader's last
 * word outranks every automatic play, so scrolling away and back does not
 * restart what they paused; leaving the screen always pauses.
 *
 * Only below lg, with motion allowed and data not being saved. Elsewhere it
 * renders its child and nothing else: from lg the pan is the hover's, and
 * without motion or with Save-Data the page is never fetched (PreviewLoader).
 */
export function ShotPan({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const choice = useRef<"play" | "pause" | null>(null);
  const inView = useRef(false);
  const [available, setAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const stacked = window.matchMedia(`${media.stacked} and (prefers-reduced-motion: no-preference)`);

    const update = () => {
      const can = stacked.matches && !savingData();
      setAvailable(can);
      const run = can && inView.current && choice.current !== "pause";
      setPlaying(run);
      el.dataset.pan = run ? "running" : "paused";
    };

    const view = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        inView.current = entry.isIntersecting;
        update();
      },
      { threshold: 0.5 },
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
    choice.current = playing ? "pause" : "play";
    const run = !playing && inView.current;
    setPlaying(run);
    el.dataset.pan = run ? "running" : "paused";
  }

  return (
    <div ref={ref} className="relative" data-pan="paused">
      {children}
      {/* Above the card's stretched link (z-10): a button inside the link
          would be invalid, and would swallow the click either way. */}
      {available ? (
        <PlayPauseButton
          playing={playing}
          onToggle={toggle}
          what="scroll"
          className="absolute bottom-3 right-3 z-10"
        />
      ) : null}
    </div>
  );
}
