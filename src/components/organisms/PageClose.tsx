import Link from "next/link";

import { ResumeButton } from "@/components/atoms/ResumeButton";
import { cn } from "@/lib/utils";
import type { PageLink } from "@/types/content";

/**
 * The end of a secondary page: where to go next, and how to get in touch.
 *
 * Next is the dominant move — the reader who got this far is the one worth
 * keeping — so it takes the full sheet in display type. Previous, related
 * reading and the way back to the overview sit beneath it at reading size, and the
 * last line is the two actions the whole site exists to earn: an email, and
 * the résumé.
 */
export function PageClose({
  prev,
  next,
  related,
  email,
  resume,
}: {
  prev?: PageLink;
  next?: PageLink;
  related?: { label: string; href: string }[];
  email: { href: string; label: string };
  resume: { href: string };
}) {
  return (
    <footer className="page-close">
      <div className="sheet page-close__sheet">
        <nav aria-label="Keep reading">
          {next ? (
            <Link
              href={next.href}
              className="rise page-close__next"
            >
              <span className="label page-close__next-meta">
                Next
                <span className="chip meta index-chip">{next.index}</span>
                {next.group ? <span>{next.group.label}</span> : null}
              </span>
              <span className="page-close__next-body">
                <span className="page-close__next-text">
                  <span className="page-close__next-label">
                    {next.label}
                  </span>
                  {next.summary ? (
                    <span className="page-close__next-summary">
                      {next.summary}
                    </span>
                  ) : null}
                </span>
                <span
                  aria-hidden="true"
                  className="page-close__next-arrow"
                >
                  →
                </span>
              </span>
            </Link>
          ) : null}

          <div className={cn("page-close__more", next && "page-close__more--after-next")}>
            {prev ? (
              <div>
                <p className="label page-close__label">Previous</p>
                <Link
                  href={prev.href}
                  className="page-close__prev"
                >
                  <span
                    aria-hidden="true"
                    className="fast-move page-close__back-arrow"
                  >
                    ←
                  </span>
                  <span className="meta page-close__prev-index">{prev.index}</span>
                  <span className="display-tight page-close__prev-label">
                    {prev.label}
                  </span>
                </Link>
              </div>
            ) : (
              <div />
            )}

            {related && related.length > 0 ? (
              <div>
                <p className="label page-close__label">Read alongside</p>
                <ul className="page-close__related">
                  {related.map((r) => (
                    <li key={r.href}>
                      <Link
                        href={r.href}
                        className="text-link page-close__related-link"
                      >
                        {r.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </nav>

        <div className="page-close__actions">
          <Link href="/" className="label page-close__home">
            <span
              aria-hidden="true"
              className="fast-move page-close__back-arrow"
            >
              ←
            </span>
            All work
          </Link>
          <a
            href={email.href}
            className="page-close__email"
          >
            {email.label}
          </a>
          <ResumeButton href={resume.href} gap="wide" className="ml-auto" />
        </div>
      </div>
    </footer>
  );
}
