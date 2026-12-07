import type { Metadata } from "next";
import { teamContent } from "@/content/team";

export const metadata: Metadata = {
  title: teamContent.heading,
  description: teamContent.intro,
};

export default function TeamPage() {
  const publishedMembers = teamContent.members.filter(
    (member) => member.consentToPublish
  );

  return (
    <div className="space-y-10 md:space-y-16">
      <header className="card-3d max-w-[720px] space-y-3 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-6">
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
          {teamContent.heading}
        </h1>
        <p className="text-[16px] text-[var(--color-muted)]">
          {teamContent.intro}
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
              className="card-3d space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-6"
            >
              <div className="flex items-center gap-3 border-b border-[var(--color-border)] pb-3">
                <span aria-hidden="true" className="section-index">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2 className="text-[20px] font-semibold text-[var(--color-text)]">
                  {group.title}
                </h2>
              </div>

              {members.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {members.map((member) => (
                    <div
                      key={`${member.group}-${member.name}`}
                      className="rounded-[6px] border border-[var(--color-border)] p-4"
                    >
                      <p className="text-[16px] font-semibold text-[var(--color-text)]">
                        {member.name}
                      </p>
                      <p className="mt-1 text-[14px] text-[var(--color-muted)]">
                        {member.role}
                      </p>
                      {member.linkedin ? (
                        <a
                          href={member.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-block text-[14px] text-[var(--color-accent)] underline-offset-4 hover:underline"
                        >
                          {teamContent.linkedinLabel}
                        </a>
                      ) : null}
                    </div>
                  ))}
                </div>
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
