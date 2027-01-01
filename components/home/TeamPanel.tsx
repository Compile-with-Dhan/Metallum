"use client";

import { teamContent } from "@/content/team";
import type { LiveTeamConfig } from "@/lib/admin-types";
import { isSafeExternalHttpsUrl } from "@/lib/validation";

export function TeamPanel({ config = teamContent }: { config?: LiveTeamConfig }) {
  const members = config.members?.length ? config.members : teamContent.members;
  const published = members.filter((m) => m.consentToPublish);

  return (
    <div className="space-y-12">
      {teamContent.groups.map((group) => {
        const list = published.filter((m) => m.group === group.id);

        return (
          <section key={group.id} className="space-y-4 text-center">
            <h3 className="text-[28px] font-bold uppercase">{group.title}</h3>

            {list.length === 0 && (
              <p className="text-[var(--color-muted)]">{group.emptyMessage}</p>
            )}

            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {list.map((m, i) => (
                <article key={i} className="rounded-2xl border border-[var(--color-border)] p-3">
                  {m.photoPath?.trim() && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={m.photoPath.trim()}
                      alt={m.name || "Team member"}
                      loading="lazy"
                      className="aspect-[4/5] w-full rounded-xl object-cover"
                    />
                  )}
                  <p className="mt-2 font-bold">{m.name || "TBA"}</p>
                  <p className="text-sm text-[var(--color-muted)]">{m.role || "TBA"}</p>
                  {m.linkedin && isSafeExternalHttpsUrl(m.linkedin) && (
                    <a
                      href={m.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-[var(--color-accent)] underline"
                    >
                      {config.linkedinLabel ?? teamContent.linkedinLabel}
                    </a>
                  )}
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}