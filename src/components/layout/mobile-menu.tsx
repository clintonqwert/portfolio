"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { BarCrumbs, RailNav } from "@/components/layout/rail-nav";
import type { NavEntry } from "@/lib/content/navigation";

const EASE = "duration-[var(--duration-fast)] ease-[var(--ease-out-quart)]";

/** The ring the theme toggle wears, so the bar's two controls match. */
const RING =
  "inline-flex items-center gap-2 px-2.5 py-1.5 font-display text-xs font-medium uppercase leading-4 tracking-[0.08em] text-rail-ink shadow-[inset_0_0_0_1px_var(--color-rail-line)] transition-[box-shadow] hover:shadow-[inset_0_0_0_1px_var(--color-rail-ink)] " +
  EASE;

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
    const wide = window.matchMedia("(min-width: 64rem)");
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
        <div className="min-w-0">
          <Link href="/" className="block truncate no-underline">
            <span className="font-display text-sm font-semibold uppercase tracking-[0.04em] text-rail-ink">
              {name}
            </span>
          </Link>
          <BarCrumbs links={links} />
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
          className={`${RING} shrink-0 cursor-pointer`}
        >
          <MenuIcon />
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
            <span className="font-display text-sm font-semibold uppercase tracking-[0.04em]">
              {name}
            </span>
            <button
              type="button"
              onClick={close}
              className={`${RING} shrink-0 cursor-pointer`}
            >
              <CloseIcon />
              Close
            </button>
          </div>

          {profile}

          <nav aria-label="Sections" className="sheet mt-5">
            <div className="border-t border-rail-line pt-3">
              <RailNav links={links} variant="sheet" />
            </div>
          </nav>

          <div className="sheet mt-auto pb-6">
            <div className="border-t border-rail-line pt-4">{footer}</div>
          </div>
        </div>
      </dialog>
    </>
  );
}

function MenuIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M2 4.5h12M2 8h12M2 11.5h12" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
    </svg>
  );
}
