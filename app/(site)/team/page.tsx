import type { Metadata } from "next";
import { TeamCarousel } from "@/components/team/TeamCarousel";
import { teamContent } from "@/content/team";
import { getTeamConfig } from "@/lib/site-content";

export const revalidate = 60;

export const metadata: Metadata = {
  title: teamContent.heading,
  description: teamContent.intro,
};

export default async function TeamPage() {
  const liveTeam = await getTeamConfig();
  const publishedMembers = liveTeam.members.filter(
    (member) => member.consentToPublish
  );

  return (
    <div className="w-full min-w-0 space-y-10 md:space-y-16">
      <header className="glass-panel max-w-[720px] space-y-3 rounded-3xl p-6 sm:p-8">
        <p className="editorial-eyebrow">Organising Crew</p>
        <h1 className="editorial-heading text-[clamp(2.4rem,5.5vw,3.75rem)]">
          {liveTeam.heading}
          <span className="text-[var(--color-accent)]">.</span>
        </h1>
        <span aria-hidden="true" className="editorial-bar block" />
        <p className="text-[16px] text-[var(--color-muted)]">
          {liveTeam.intro}
        </p>
      </header>

      <div className="space-y-8">
        {teamContent.groups.map((group, index) => {
          const members = publishedMembers.filter(
            (member) => member.group === group.id
          );

          return (
            <section
              key={group.id}
              className="glass-panel space-y-6 rounded-3xl p-5 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="section-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h2 className="font-display text-[22px] font-bold uppercase tracking-[-0.01em] text-[var(--color-text)]">
                    {group.title}
                  </h2>
                </div>
                {members.length > 0 ? (
                  <span className="section-index">{members.length}</span>
                ) : null}
              </div>

              {members.length > 0 ? (
                <TeamCarousel
                  groupTitle={group.title}
                  members={members}
                  linkedinLabel={liveTeam.linkedinLabel}
                />
              ) : (
                <p className="text-[14px] text-[var(--color-muted)]">
                  {group.emptyMessage}
                </p>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
