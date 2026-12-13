"use client";

import { useSyncExternalStore } from "react";

import { Icon } from "@/components/atoms/Icons";
import { RING_CONTROL } from "@/components/atoms/recipes";
import { cn } from "@/lib/utils";

type Theme = "light" | "dark";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

const getSnapshot = (): Theme =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

const getServerSnapshot = (): Theme => "light";

/**
 * Day / night toggle.
 *
 * The theme lives on <html data-theme>, set before paint by the inline script
 * in layout.tsx. That attribute is the source of truth, so this subscribes to
 * it with useSyncExternalStore rather than mirroring it into React state —
 * mirroring in an effect causes a cascading render, and would also drift if
 * anything else changed the attribute.
 *
 * The server cannot know the reader's theme (a stored choice, else the system
 * setting), so its snapshot is light, the script's own fallback. The icon and
 * the name follow it together, and hydration swaps both at once for a reader
 * on dark.
 *
 * The state is said once, in the name ("Dark theme — switch to light"), not
 * also in aria-pressed. With both, a screen reader announced "Dark theme —
 * switch to light, toggle button, pressed": the name naming an action and
 * "pressed" a state, two answers to one question. A pressed toggle would need
 * a name that never changes, and this one has to change: with no word on the
 * button, the name is the only place the state is said.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isDark = theme === "dark";

  function toggle() {
    const next: Theme = isDark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Blocked storage: the theme still applies for this visit.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      // Icon only, so the state is in the name. It once had a "Dark"/"Light"
      // label for the phone bar; the bar's menu replaced that (2026-12-05).
      aria-label={isDark ? "Dark theme — switch to light" : "Light theme — switch to dark"}
      className={cn(RING_CONTROL, "px-2.5 py-1.5 text-rail-muted hover:text-rail-ink", className)}
    >
      <Icon name={isDark ? "moon" : "sun"} className="size-3.5" />
    </button>
  );
}
