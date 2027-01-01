"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { teamContent } from "@/content/team";
import type { LiveTeamConfig } from "@/lib/admin-types";
import { isSafeExternalHttpsUrl } from "@/lib/validation";
import { valueOrTba } from "./PanelDetailList";

interface TeamPanelProps {
  config?: LiveTeamConfig;
}

// Set to false (or delete this block) before going live.
const SHOW_DEMO_CARDS = true;

function demoMembers(group: LiveTeamConfig["groups"][number]["id"]) {
  return [1, 2, 3, 4, 5].map(
    (number) =>
      ({
        group,
        name: `Demo Member ${number}`,
        role: "Placeholder role",
        photoPath: `https://picsum.photos/seed/${group}-${number}/540/740`,
        linkedin: "",
        consentToPublish: true,
      }) as LiveTeamConfig["members"][number],
  );
}

function TeamCarousel({
  group,
  members,
  linkedinLabel,
}: {
  group: LiveTeamConfig["groups"][number];
  members: LiveTeamConfig["members"];
  linkedinLabel: string;
}) {
  const [selectedIndex, setActiveIndex] = useState(0);
  const dragStart = useRef<number | null>(null);
  const dragged = useRef(false);

  const total = members.length;
  // Stays valid if the live config removes members.
  const activeIndex = Math.min(selectedIndex, total - 1);

  const next = () => {
    setActiveIndex((activeIndex + 1) % total);
  };

  const previous = () => {
    setActiveIndex((activeIndex - 1 + total) % total);
  };

  const getOffset = (index: number) => {
    let offset = index - activeIndex;

    if (offset > total / 2) offset -= total;
    if (offset < -total / 2) offset += total;

    return offset;
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    dragStart.current = event.clientX;
    dragged.current = false;
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragStart.current === null) return;

    const difference = event.clientX - dragStart.current;
    dragStart.current = null;

    if (Math.abs(difference) <= 45) return;
    dragged.current = true;
    if (difference < 0) next();
    else previous();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    if (event.key === "ArrowRight") next();
    else previous();
  };

  return (
    <section className="relative w-full py-10">

      {/* Group heading */}

      <div className="relative z-10 mb-12 text-center">

        <span className="mb-3 inline-block text-[10px] font-bold uppercase tracking-[5px] text-[var(--color-muted)]">
          Meet the people behind
        </span>

        <h3 className="font-display text-3xl font-black uppercase tracking-tight text-[var(--color-text)] sm:text-5xl">
          {group.title}
        </h3>

        <div className="mx-auto mt-4 h-[2px] w-16 bg-[#4169e1]" />

        <p className="mt-4 text-xs uppercase tracking-[3px] text-[var(--color-muted)]">
          {String(total).padStart(2, "0")} Team Members
        </p>

      </div>

      {/* 3D carousel */}

      <div
        className="relative mx-auto flex h-[440px] w-full max-w-[1100px] touch-pan-y select-none items-center justify-center overflow-hidden sm:h-[500px]"
        style={{ perspective: "1200px" }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => (dragStart.current = null)}
        onPointerLeave={() => (dragStart.current = null)}
        onClickCapture={(event) => {
          // A swipe must not also count as a click on a card.
          if (dragged.current) {
            event.preventDefault();
            event.stopPropagation();
            dragged.current = false;
          }
        }}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${group.title} members`}
      >

        {/* Background decoration */}

        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#4169e1]/10 blur-[100px]" />

        {/* Cards */}

        {members.map((member, index) => {

          const offset = getOffset(index);
          const distance = Math.abs(offset);
          const isActive = offset === 0;

          const photo = member.photoPath.trim();

          const linkedin =
            member.linkedin &&
            isSafeExternalHttpsUrl(member.linkedin)
              ? member.linkedin
              : "";

          const visible = distance <= 2;

          return (
            <div
              key={`${member.group}-${member.name}-${index}`}
              aria-hidden={!isActive}
              onClick={() => {
                if (!isActive) setActiveIndex(index);
              }}
              className="absolute left-1/2 top-1/2 cursor-pointer motion-reduce:!transition-none"
              style={{
                width: "min(68vw, 270px)",
                height: "min(370px, 82%)",

                transform: `
                  translate(-50%, -50%)
                  translateX(calc(${offset} * min(190px, 36vw)))
                  translateZ(${-distance * 90}px)
                  rotateY(${-offset * 32}deg)
                  scale(${isActive ? 1 : 0.82})
                `,

                opacity: visible ? (isActive ? 1 : 0.55) : 0,

                zIndex: 10 - distance,

                filter: isActive
                  ? "none"
                  : "brightness(0.55)",

                pointerEvents: visible ? "auto" : "none",

                transition:
                  "transform 650ms cubic-bezier(.22,.61,.36,1), opacity 500ms ease, filter 500ms ease",

                transformStyle: "preserve-3d",
                backfaceVisibility: "hidden",
              }}
            >

              <article
                className={`
                  group relative h-full w-full overflow-hidden
                  rounded-[20px] border
                  bg-[#10141d]
                  shadow-[0_25px_70px_rgba(0,0,0,0.55)]
                  transition-colors duration-500
                  ${isActive
                    ? "border-[#4169e1]/80 shadow-[0_25px_70px_rgba(65,105,225,0.45)]"
                    : "border-white/10"}
                `}
              >

                {/* Member photo */}

                {photo ? (

                  <Image
                    src={photo}
                    alt={`${member.name}, ${member.role}`}
                    fill
                    sizes="(max-width: 640px) 68vw, 270px"
                    priority={isActive}
                    draggable={false}
                    unoptimized={
                      photo.endsWith(".svg") ||
                      !photo.startsWith("/")
                    }
                    className="
                      object-cover
                      transition-transform duration-700
                      group-hover:scale-105
                    "
                  />

                ) : (

                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#1b2440] to-[#08090b]">

                    <span className="font-display text-7xl font-black text-white/10">
                      {member.name.charAt(0).toUpperCase()}
                    </span>

                  </div>

                )}

                {/* Image overlays */}

                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />

                <div className="absolute inset-0 bg-gradient-to-br from-[#4169e1]/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                {/* Top label */}

                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5">

                  <span className="text-[9px] font-bold uppercase tracking-[3px] text-white/60">
                    METALLUM / TEAM
                  </span>

                  <span className="text-xs font-bold text-white/70">
                    {String(index + 1).padStart(2, "0")}
                    {" / "}
                    {String(total).padStart(2, "0")}
                  </span>

                </div>

                {/* Member information */}

                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">

                  <div className="mb-3 h-[2px] w-10 bg-[#4169e1]" />

                  <h4 className="break-words font-display text-2xl font-black uppercase leading-tight text-white sm:text-[27px]">
                    {valueOrTba(member.name)}
                  </h4>

                  <p className="mt-2 text-xs font-medium uppercase tracking-[2px] text-white/65">
                    {valueOrTba(member.role)}
                  </p>

                  {linkedin && (

                    <a
                      href={linkedin}
                      tabIndex={isActive ? 0 : -1}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => event.stopPropagation()}
                      className="
                        mt-5 inline-flex items-center gap-2
                        border-b border-[#9DB4FF]/40
                        pb-1 text-[11px] font-bold uppercase
                        tracking-[2px] text-[#9DB4FF]
                        transition-colors hover:text-white
                      "
                    >
                      {linkedinLabel}
                      <span aria-hidden="true">↗</span>
                    </a>

                  )}

                </div>

                {/* Active card indicator */}

                {isActive && (

                  <div className="absolute right-5 top-16 h-2 w-2 rounded-full bg-[#4169e1] shadow-[0_0_15px_#4169e1]" />

                )}

              </article>

            </div>

          );

        })}

        {/* Previous button */}

        {total > 1 && (<>

        <button
          type="button"
          onClick={previous}
          aria-label="Previous member"
          className="
            absolute left-2 z-30
            flex h-10 w-10 items-center justify-center
            rounded-full border border-white/15
            bg-black/50 text-white backdrop-blur-md
            transition-all duration-300
            hover:scale-110 hover:border-[#4169e1]
            hover:bg-[#4169e1]
            sm:left-8 sm:h-12 sm:w-12
          "
        >
          <span className="text-xl" aria-hidden="true">←</span>
        </button>

        {/* Next button */}

        <button
          type="button"
          onClick={next}
          aria-label="Next member"
          className="
            absolute right-2 z-30
            flex h-10 w-10 items-center justify-center
            rounded-full border border-white/15
            bg-black/50 text-white backdrop-blur-md
            transition-all duration-300
            hover:scale-110 hover:border-[#4169e1]
            hover:bg-[#4169e1]
            sm:right-8 sm:h-12 sm:w-12
          "
        >
          <span className="text-xl" aria-hidden="true">→</span>
        </button>
        </>)}

      </div>

      {/* Bottom navigation */}

      <div className="relative z-20 mt-5 flex flex-col items-center gap-5">

        {/* Pagination */}

        <div className="flex items-center justify-center gap-2">

          {members.map((member, index) => (

            <button
              key={`${member.group}-${member.name}-dot`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`View ${member.name}`}
              aria-current={activeIndex === index ? "true" : undefined}
              className={`
                h-[3px] rounded-full transition-all duration-500
                ${activeIndex === index
                  ? "w-9 bg-[#4169e1]"
                  : "w-3 bg-white/20 hover:bg-white/50"}
              `}
            />

          ))}

        </div>

        {/* Counter */}

        <div className="flex items-center gap-3 font-mono text-xs">

          <span className="font-bold text-[#9DB4FF]">
            {String(activeIndex + 1).padStart(2, "0")}
          </span>

          <div className="h-px w-10 bg-white/20" />

          <span className="text-white/40">
            {String(total).padStart(2, "0")}
          </span>

        </div>

        <p className="text-[9px] uppercase tracking-[3px] text-[var(--color-muted)]">
          DRAG, CLICK OR USE ARROW KEYS
        </p>

      </div>

    </section>
  );
}

export function TeamPanel({
  config = teamContent,
}: TeamPanelProps) {

  const published = config.members.filter(
    (member) => member.consentToPublish,
  );

  // Saved or live config can arrive without `groups`.
  const groups = config.groups ?? teamContent.groups;

  return (

    <div className="relative w-full space-y-16 overflow-hidden pb-12">

      {/* Main heading */}

      <header className="relative z-10 px-4 pt-8 text-center">

        <span className="text-[10px] font-bold uppercase tracking-[5px] text-[var(--color-muted)]">
          THE MINDS BEHIND THE MAGIC
        </span>

        <h2 className="mt-4 font-display text-5xl font-black uppercase tracking-tight text-[var(--color-text)] sm:text-7xl">

          OUR{" "}
          <span className="text-[#5b7cfa]">
            TEAM
          </span>

        </h2>

        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[var(--color-muted)]">
          Meet the passionate individuals who transform
          ideas into extraordinary experiences.
        </p>

      </header>

      {/* Team groups */}

      {groups.map((group) => {

        const members = [
          ...published.filter((member) => member.group === group.id),
          ...(SHOW_DEMO_CARDS ? demoMembers(group.id) : []),
        ];

        return (

          <div key={group.id}>

            {members.length === 0 ? (

              <section className="px-4 py-12 text-center">

                <h3 className="font-display text-2xl font-bold uppercase text-[var(--color-text)]">
                  {group.title}
                </h3>

                <p className="mt-3 text-sm text-[var(--color-muted)]">
                  {group.emptyMessage}
                </p>

              </section>

            ) : (

              <TeamCarousel
                group={group}
                members={members}
                linkedinLabel={config.linkedinLabel ?? teamContent.linkedinLabel}
              />

            )}

          </div>

        );

      })}

    </div>

  );
}