import { ResumeButton } from "@/components/atoms/ResumeButton";

/**
 * The landing's last screen: what the reader needs to start a conversation.
 * Lives inside the page's one ink chapter, so every line is `surface` on `fg`,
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
      <p className="contact-block__availability">{availability}.</p>
      <ul className="contact-block__facts">
        {facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
      <div className="contact-block__actions">
        <a
          href={email.href}
          className="contact-block__email"
        >
          {email.label}
        </a>
        {/* The accent on ink: the résumé is orange everywhere. Hover goes to
            paper, since the button's usual ink would vanish into the block. */}
        <ResumeButton
          href={resume.href}
          size="large"
          tone="on-ink"
        >
          Download résumé
        </ResumeButton>
      </div>
      <ul className="contact-block__links">
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className="text-link contact-block__link"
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
