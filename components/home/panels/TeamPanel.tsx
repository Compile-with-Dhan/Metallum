import Image from "next/image";
import { teamContent } from "@/content/team";
import type { LiveTeamConfig } from "@/lib/admin-types";
import { isSafeExternalHttpsUrl } from "@/lib/validation";
import { valueOrTba } from "./PanelDetailList";
import { SlashDivider } from "./SlashDivider";

export function TeamPanel({
  config = teamContent,
}: {
  config?: LiveTeamConfig;
}) {
  const publishedMembers = config.members.filter(
    (member) => member.consentToPublish
  );

  return (
    <div className="space-y-6">
      {teamContent.groups.map((group, groupIndex) => {
        const members = publishedMembers.filter(
          (member) => member.group === group.id
        );

        return (
          <div key={group.id} className="space-y-6">
            {groupIndex > 0 ? <SlashDivider /> : null}
            <section className="space-y-3">
            <h3 className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              {group.title}
            </h3>

            {members.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {members.map((member) => {
                  const hasPhoto = member.photoPath.trim().length > 0;
                  const isSvg = member.photoPath.endsWith(".svg");
                  const isRemote = !member.photoPath.startsWith("/");
                  const safeLinkedin =
                    member.linkedin &&
                    member.linkedin.trim().length > 0 &&
                    isSafeExternalHttpsUrl(member.linkedin)
                      ? member.linkedin
                      : "";

                  return (
                    <article
                      key={`${member.group}-${member.name}`}
                      className="space-y-3 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-4"
                    >
                      <div className="relative aspect-square w-full overflow-hidden rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]">
                        {hasPhoto ? (
                          <>
                            <Image
                              src={member.photoPath}
                              alt={`${member.name}, ${member.role}`}
                              fill
                              sizes="(max-width: 640px) 100vw, 240px"
                              unoptimized={isSvg || isRemote}
                              className="object-cover grayscale contrast-125"
                            />
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-[#FF6A1A]/15 mix-blend-multiply"
                            />
                          </>
                        ) : (
                          <div className="flex h-full w-full items-center justify-center px-3 text-center">
                            <span className="font-mono text-[12px] text-[var(--color-muted)]">
                              {valueOrTba(member.name)}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1">
                        <p className="text-[15px] font-semibold text-[var(--color-text)]">
                          {valueOrTba(member.name)}
                        </p>
                        <p className="text-[13px] text-[var(--color-muted)]">
                          {valueOrTba(member.role)}
                        </p>
                        {safeLinkedin ? (
                          <a
                            href={safeLinkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block pt-1 text-[13px] text-[var(--color-accent)] underline-offset-4 hover:underline"
                          >
                            {config.linkedinLabel}
                          </a>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
                <p className="text-[14px] text-[var(--color-muted)]">
                  {group.emptyMessage}
                </p>
              </div>
            )}
            </section>
          </div>
        );
      })}
    </div>
  );
}
