"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { BarCrumbs, RailNav } from "@/components/layout/rail-nav";
import { BrandMark } from "@/components/ui/brand-mark";
import { Icon } from "@/components/ui/icons";
import { CONTROL_LABEL, RING_CONTROL } from "@/components/ui/recipes";
import { media } from "@/lib/design-tokens";
import { cn } from "@/lib/utils";
import type { NavEntry } from "@/lib/content/navigation";

/** The name in the bar and in the sheet's own bar, so the two match. */
const NAME_TEXT = "font-display text-sm font-semibold uppercase tracking-[0.04em]";

/**
 * The phone's navigation: a bar that says where you are, and a labelled Menu
 * button that opens the rail as a full-screen sheet.
 *
 * It replaced a strip of ten pills that scrolled sideways under the bar. A
 * strip that long hides most of its pages off the edge, which is the
 * failure the mobile-navigation guides warn about. NN/g's testing found the
 * best phone navigation combines a visible part with a menu, and that the
 * menu's trigger should say "Menu". So the bar keeps the name and the
 * current page in view, and the sheet holds the whole list, the same one the
 * desktop rail shows, with the profile, theme toggle, résumé and contacts.
 * The bar's second line is the breadcrumb, so the pages drop their own
 * below lg rather than saying it twice.
 *
 * The sheet is a modal <dialog>: showModal() gives it the focus trap, Esc to
 * close and an inert page behind it, which a hand-built overlay would have
 * to reimplement. It closes on any link inside it, and if the window widens
 * past lg, where the rail takes over.
 *
 * The profile and the footer arrive rendered from SiteRail, a server
 * component, since the content layer is server-only.
 */
export function MobileMenu({
  links,
  name,
  profile,
  footer,
}: {
  links: NavEntry[];
  name: string;
  profile: ReactNode;
  footer: ReactNode;
}) {
  const sheet = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const close = () => sheet.current?.close();

  // A navigation closes the sheet: a link to another page changes the route.
  useEffect(() => {
    sheet.current?.close();
  }, [pathname]);

  useEffect(() => {
    const wide = window.matchMedia(media.lg);
    const onChange = () => {
      if (wide.matches) sheet.current?.close();
    };
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      {/* The page's own gutter (.sheet), so the name starts on the same line
          as the headline under it. min-h-[56px] is shared with the sheet's own
          bar, so Close lands exactly where Menu was. */}
      <div className="sheet flex min-h-[56px] items-center justify-between gap-3 py-2">
        <div className="flex min-w-0 items-center gap-3">
          {/* The logo goes home too. The name beside it is the named link,
              so this one is left out of the tab order and the a11y tree
              rather than announced twice. */}
          <Link href="/" tabIndex={-1} aria-hidden="true" className="shrink-0">
            <BrandMark className="h-8" />
          </Link>
          <div className="min-w-0">
            <Link href="/" className="block truncate no-underline">
              <span className={cn(NAME_TEXT, "text-rail-ink")}>
                {name}
                <span aria-hidden="true">.</span>
              </span>
            </Link>
            <BarCrumbs links={links} />
          </div>
        </div>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => {
            sheet.current?.showModal();
            setOpen(true);
          }}
          className={cn(RING_CONTROL, CONTROL_LABEL, "shrink-0 gap-2 px-2.5 py-1.5")}
        >
          <Icon name="menu" className="size-3.5" />
          Menu
        </button>
      </div>

      <dialog
        ref={sheet}
        id="site-menu"
        aria-label="Site menu"
        onClose={() => setOpen(false)}
        // A click on any link in the sheet closes it, including the page you
        // are already on, which changes no route.
        onClick={(e) => {
          if ((e.target as Element).closest("a")) close();
        }}
        className="menu-sheet m-0 h-dvh max-h-none w-full max-w-none bg-rail p-0 text-rail-ink lg:hidden"
      >
        <div className="flex min-h-full flex-col">
          <div className="sheet sticky top-0 z-10 flex min-h-[56px] items-center justify-between gap-3 border-b border-rail-line bg-rail py-2">
            <span className="flex min-w-0 items-center gap-3">
              <BrandMark className="h-8" />
              <span className={cn(NAME_TEXT, "truncate")}>
                {name}
                <span aria-hidden="true">.</span>
              </span>
            </span>
            <button
              type="button"
              onClick={close}
              className={cn(RING_CONTROL, CONTROL_LABEL, "shrink-0 gap-2 px-2.5 py-1.5")}
            >
              <Icon name="close" className="size-3.5" />
              Close
            </button>
          </div>

          {profile}

          <nav aria-label="Sections" className="sheet mt-4">
            <div className="border-t border-rail-line pt-2">
              <RailNav links={links} variant="sheet" />
            </div>
          </nav>

          <div className="sheet mt-auto pb-4">
            <div className="border-t border-rail-line pt-3">{footer}</div>
          </div>
        </div>
      </dialog>
    </>
  );
}
