import { LOGOS } from "@/lib/logos";

/**
 * Stable element id for a mark.
 *
 * Namespaced because these ids are document-global: a second SkillMarquee on
 * one page would duplicate every one of them and <use> would silently resolve
 * to whichever came first.
 */
const symbolId = (skill: string) =>
  "skill-logo-" + skill.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/**
 * Skills marquee.
 *
 * The track is rendered twice and translated by exactly -50%, which is what
 * makes the loop seamless; the duplicate is aria-hidden so a screen reader
 * hears the list once. Motion pauses on hover. Nothing in the strip takes
 * focus, so the keyboard has no way to pause it.
 *
 * Under prefers-reduced-motion nothing moves: the strip wraps to show every
 * skill, and the duplicate isn't drawn.
 *
 * Marks are defined once in a sprite and referenced with <use>. Inlining each
 * path would ship it twice because the track is duplicated — 54kB of path data
 * in the document for a decorative strip. This way the paths cost 27kB once and
 * every reference after that is a few dozen bytes.
 *
 * Not every skill has a mark, and that is deliberate: Amazon and OpenAI both
 * restrict redistribution of theirs, so those render as their label alone. The
 * row is built so a missing mark reads as intentional rather than broken — the
 * label is the constant and the mark is the addition.
 */
export function SkillMarquee({ skills }: { skills: string[] }) {
  const marks = skills.filter((skill) => LOGOS[skill]);

  return (
    <section aria-label="Skills" className="skill-marquee">
      {/* The sprite. aria-hidden and zero-sized: it is a definition, not content. */}
      <svg width="0" height="0" aria-hidden="true" className="skill-marquee__sprite">
        <defs>
          {marks.map((skill) => (
            <symbol key={skill} id={symbolId(skill)} viewBox="0 0 24 24">
              <path d={LOGOS[skill]} />
            </symbol>
          ))}
        </defs>
      </svg>

      <div className="skill-marquee__track">
        {[false, true].map((isClone) => (
          <ul
            key={String(isClone)}
            aria-hidden={isClone || undefined}
            className="skill-marquee__list"
          >
            {skills.map((skill) => (
              <li
                key={skill}
                className="skill-marquee__item"
              >
                {LOGOS[skill] ? (
                  <svg
                    aria-hidden="true"
                    className="skill-marquee__logo"
                    viewBox="0 0 24 24"
                  >
                    <use href={`#${symbolId(skill)}`} />
                  </svg>
                ) : null}
                <span className="skill-marquee__name">{skill}</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
