import { ResumeButton } from "@/components/layout/resume-button";
import { EASE } from "@/components/ui/recipes";

/**
 * The landing's last screen: what the reader needs to start a conversation.
 * Lives inside the page's one ink chapter, so every line is canvas on ink,
 * a pair the contrast gate checks in both themes. The accent is the résumé
 * button alone, as it is everywhere (PRODUCT.md principle 5).
 */
export function ContactBlock({
  availability,
  facts,
  email,
  resume,
  links,
}: {
  availability: string;
  /** Location, arrangement and work authorisation, in that order. */
  facts: readonly string[];
  email: { href: string; label: string };
  resume: { href: string; size: string };
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <p className="max-w-[40ch] text-xl leading-snug text-canvas lg:text-2xl">{availability}.</p>
      <ul className="mt-4 space-y-1 font-mono text-sm text-canvas">
        {facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href={email.href}
          className={`inline-flex items-center gap-2 bg-canvas px-5 py-3 font-mono text-sm text-ink no-underline transition-opacity ${EASE} hover:opacity-85`}
        >
          {email.label}
        </a>
        {/* The accent on ink: the résumé is orange everywhere. Hover goes to
            paper, since the button's usual ink would vanish into the block. */}
        <ResumeButton
          href={resume.href}
          className="px-5 py-3 font-mono text-sm font-normal normal-case tracking-normal hover:bg-canvas hover:text-ink"
        >
          Download résumé
        </ResumeButton>
      </div>
      <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-mono text-sm">
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className="inline-block py-1 text-canvas underline decoration-1 underline-offset-[3px] hover:decoration-2"
            >
              {link.label}
              <span aria-hidden="true"> ↗</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
