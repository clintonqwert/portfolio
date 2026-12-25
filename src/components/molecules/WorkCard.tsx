import Link from "next/link";

import { ShotPan } from "@/components/molecules/ShotPan";
import { WorkShot } from "@/components/molecules/WorkShot";
import { ShotVideo } from "@/components/molecules/ShotVideo";
import type { AgentRole, WorkPreview, FeaturedWork } from "@/types/content";

/**
 * A featured project: the live page, a recording of it, or (for the AI
 * workflow) its roles; then the capability it proves, one paragraph, the
 * stack, and one specific call to action.
 *
 * The call to action is the card's one link, stretched over the whole card
 * (its ::after), so the card is clickable anywhere and a screen reader hears
 * one link with a specific name. A recording's or a pan's button sits above the
 * stretch (its z-index): a button inside a link is invalid, and would swallow the
 * click either way.
 */
export function WorkCard({ work, preview }: { work: FeaturedWork; preview?: WorkPreview }) {
  return (
    <article className="fade-colors work-card">
      {work.video ? (
        <div className="work-card__media">
          <ShotVideo video={work.video} />
        </div>
      ) : preview ? (
        <ShotPan>
          <WorkShot preview={preview} />
        </ShotPan>
      ) : work.roles ? (
        <RolesPanel roles={work.roles} />
      ) : null}

      <div className="work-card__body">
        <p className="label work-card__capability">{work.capability}</p>
        <h3 className="display-tight work-card__title">{work.name}</h3>
        <p className="work-card__text">{work.text}</p>
        <ul className="meta work-card__stack">
          {work.stack.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
        <Link
          href={work.href}
          className="fade-colors work-card__cta"
        >
          {work.cta}
          <span aria-hidden="true" className="fast-move work-card__arrow">
            →
          </span>
        </Link>
      </div>
    </article>
  );
}

/**
 * The AI card's picture: the five roles and what each hands back, in the same
 * frame a page screenshot gets. One writes; the rest report. That limit is a
 * role contract, not a tool permission (profile.ts), and the panel says so.
 */
function RolesPanel({ roles }: { roles: AgentRole[] }) {
  return (
    <div className="work-card__roles">
      <dl className="work-card__role-list">
        {roles.map((role) => (
          <div key={role.term} className="work-card__role">
            <dt className="work-card__role-term">
              {role.term}
              {role.writes ? (
                <span className="chip meta index-chip">writes</span>
              ) : null}
            </dt>
            <dd className="meta work-card__role-returns">{role.returns}</dd>
          </div>
        ))}
      </dl>
      <p className="meta work-card__roles-note">One writes code and four only report, by role contract.</p>
    </div>
  );
}
