import type { Metadata } from "next";
import Image from "next/image";
import { teamContent } from "@/content/team";
import { getTeamConfig } from "@/lib/site-content";
import { isSafeExternalHttpsUrl } from "@/lib/validation";

export const dynamic = "force-dynamic";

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
      <header className="card-3d max-w-[720px] space-y-3 rounded-[6px] border border-[var(--color-border)] border-l-[3px] border-l-[var(--color-accent)] bg-[var(--color-bg)] p-4 sm:p-6">
        <h1 className="text-[28px] font-semibold leading-tight text-[var(--color-text)] md:text-[40px]">
          {liveTeam.heading}
        </h1>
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
              className="card-3d space-y-4 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-6"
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
                  {members.map((member) => {
                    const safeLinkedin =
                      member.linkedin && isSafeExternalHttpsUrl(member.linkedin)
                        ? member.linkedin
                        : "";

                    return (
                      <div
                        key={`${member.group}-${member.name}`}
                        className="flex items-start gap-4 rounded-[6px] border border-[var(--color-border)] p-4"
                      >
                        {member.photoPath ? (
                          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]">
                            <Image
                              src={member.photoPath}
                              alt={member.name}
                              fill
                              sizes="56px"
                              unoptimized={
                                member.photoPath.endsWith(".svg") ||
                                !member.photoPath.startsWith("/")
                              }
                              className="object-cover"
                            />
                          </div>
                        ) : null}
                        <div className="min-w-0">
                          <p className="hud-wrap-anywhere text-[16px] font-semibold text-[var(--color-text)]">
                            {member.name}
                          </p>
                          <p className="hud-wrap-anywhere mt-1 text-[14px] text-[var(--color-muted)]">
                            {member.role}
                          </p>
                          {safeLinkedin ? (
                            <a
                              href={safeLinkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2 inline-block text-[14px] text-[var(--color-accent)] underline-offset-4 hover:underline"
                            >
                              {liveTeam.linkedinLabel}
                            </a>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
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
