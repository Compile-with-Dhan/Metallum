"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { TeamMember } from "@/content/team";
import { isSafeExternalHttpsUrl } from "@/lib/validation";

interface TeamCarouselProps {
  groupTitle: string;
  members: TeamMember[];
  linkedinLabel: string;
}

function displayOrTba(value: string | undefined): string {
  const trimmed = value?.trim() ?? "";
  return trimmed.length > 0 ? trimmed : "TBA";
}

export function TeamCarousel({
  groupTitle,
  members,
  linkedinLabel,
}: TeamCarouselProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const dragStartRef = useRef<number | null>(null);
  const draggedRef = useRef(false);

  const total = members.length;
  if (total === 0) {
    return null;
  }

  const activeIndex = Math.min(selectedIndex, total - 1);

  function goNext() {
    setSelectedIndex((prev) => (prev + 1) % total);
  }

  function goPrevious() {
    setSelectedIndex((prev) => (prev - 1 + total) % total);
  }

  function getOffset(index: number): number {
    let offset = index - activeIndex;
    if (total > 2) {
      if (offset > total / 2) offset -= total;
      if (offset < -total / 2) offset += total;
    }
    return offset;
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (total <= 1) return;
    dragStartRef.current = event.clientX;
    draggedRef.current = false;
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (dragStartRef.current === null || total <= 1) return;
    const deltaX = event.clientX - dragStartRef.current;
    dragStartRef.current = null;
    if (Math.abs(deltaX) <= 44) return;
    draggedRef.current = true;
    if (deltaX < 0) {
      goNext();
    } else {
      goPrevious();
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (total <= 1) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    if (event.key === "ArrowRight") {
      goNext();
    } else {
      goPrevious();
    }
  }

  return (
    <div className="w-full space-y-5">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={`${groupTitle} members`}
        tabIndex={total > 1 ? 0 : undefined}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragStartRef.current = null;
        }}
        onPointerLeave={() => {
          dragStartRef.current = null;
        }}
        onClickCapture={(event) => {
          if (draggedRef.current) {
            event.preventDefault();
            event.stopPropagation();
            draggedRef.current = false;
          }
        }}
        onKeyDown={handleKeyDown}
        className="relative mx-auto flex h-[410px] w-full max-w-[1040px] touch-pan-y select-none items-center justify-center overflow-hidden rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] sm:h-[450px]"
        style={{ perspective: "1200px" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[240px] w-[240px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,var(--color-ember-ambient),transparent_72%)]"
        />

        {members.map((member, index) => {
          const offset = getOffset(index);
          const distance = Math.abs(offset);
          const isActive = offset === 0;
          const visible = distance <= 2;
          const photo = member.photoPath?.trim() ?? "";
          const isUnoptimized = photo.endsWith(".svg") || !photo.startsWith("/");
          const nameText = displayOrTba(member.name);
          const roleText = displayOrTba(member.role);
          const safeLinkedin =
            member.linkedin && isSafeExternalHttpsUrl(member.linkedin)
              ? member.linkedin
              : "";

          return (
            <div
              key={`${member.group}-${nameText}-${index}`}
              aria-hidden={!isActive}
              onClick={() => {
                if (!isActive) setSelectedIndex(index);
              }}
              className={
                isActive
                  ? "absolute left-1/2 top-1/2 motion-reduce:!transition-none"
                  : "absolute left-1/2 top-1/2 cursor-pointer motion-reduce:!transition-none"
              }
              style={{
                width: "min(72vw, 276px)",
                height: "min(368px, 86%)",
                transform: `translate(-50%, -50%) translateX(calc(${offset} * min(195px, 38vw))) translateZ(${-distance * 92}px) rotateY(${-offset * 30}deg) scale(${isActive ? 1 : 0.82})`,
                opacity: visible ? (isActive ? 1 : 0.56) : 0,
                zIndex: 10 - distance,
                pointerEvents: visible ? "auto" : "none",
                transition:
                  "transform 560ms cubic-bezier(0.22,0.61,0.36,1), opacity 420ms ease",
                transformStyle: "preserve-3d",
                backfaceVisibility: "hidden",
              }}
            >
              <article
                className={
                  isActive
                    ? "group relative h-full w-full overflow-hidden rounded-3xl border border-[var(--color-border-strong)] bg-[#0b090a] shadow-[0_24px_60px_-16px_rgba(255,106,26,0.35)]"
                    : "group relative h-full w-full overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[#0b090a] shadow-[0_20px_48px_-20px_rgba(0,0,0,0.75)]"
                }
              >
                {photo ? (
                  <Image
                    src={photo}
                    alt={`${nameText}, ${roleText}`}
                    fill
                    sizes="(max-width: 640px) 72vw, 276px"
                    priority={isActive}
                    draggable={false}
                    unoptimized={isUnoptimized}
                    className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_50%_38%,rgba(184,62,0,0.42),#141012_58%,#070607_100%)]">
                    <span className="font-display text-7xl font-black text-white/20">
                      {nameText.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(5,5,7,0.96)_12%,rgba(5,5,7,0.52)_42%,rgba(5,5,7,0.12)_72%,rgba(5,5,7,0.45)_100%)]"
                />

                <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 py-4">
                  <span className="rounded-full border border-white/15 bg-[#09090d]/85 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/85">
                    Crew
                  </span>
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-white/80">
                    {String(index + 1).padStart(2, "0")} /{" "}
                    {String(total).padStart(2, "0")}
                  </span>
                </div>

                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute right-4 top-14 h-2 w-2 rounded-full bg-[#ff6a1a] shadow-[0_0_12px_#ff6a1a]"
                  />
                ) : null}

                <div className="absolute inset-x-0 bottom-0 p-5">
                  <span
                    aria-hidden="true"
                    className="mb-3 block h-[2px] w-10 rounded-full bg-[#ff6a1a]"
                  />
                  <h3 className="hud-wrap-anywhere font-display text-[24px] font-black uppercase leading-tight tracking-[-0.02em] text-white">
                    {nameText}
                  </h3>
                  <p className="hud-wrap-anywhere mt-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-200">
                    {roleText}
                  </p>
                  {safeLinkedin ? (
                    <a
                      href={safeLinkedin}
                      tabIndex={isActive ? 0 : -1}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => event.stopPropagation()}
                      className="mt-4 inline-flex items-center gap-1.5 border-b border-[#ff9f68]/60 pb-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#ff9f68] hover:text-white"
                    >
                      <span>{linkedinLabel}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                </div>
              </article>
            </div>
          );
        })}

        {total > 1 ? (
          <>
            <button
              type="button"
              onClick={goPrevious}
              aria-label={`Previous ${groupTitle} member`}
              className="absolute left-2 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-text)] sm:left-4 lg:bg-[var(--color-surface-glass)] lg:backdrop-blur-md"
            >
              <span aria-hidden="true" className="text-lg leading-none">
                ←
              </span>
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={`Next ${groupTitle} member`}
              className="absolute right-2 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-accent-text)] sm:right-4 lg:bg-[var(--color-surface-glass)] lg:backdrop-blur-md"
            >
              <span aria-hidden="true" className="text-lg leading-none">
                →
              </span>
            </button>
          </>
        ) : null}
      </div>

      {total > 1 ? (
        <div className="flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {members.map((member, index) => {
              const labelName = displayOrTba(member.name);
              const isSelected = activeIndex === index;
              return (
                <button
                  key={`${member.group}-${labelName}-dot-${index}`}
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  aria-label={`View ${labelName}`}
                  aria-current={isSelected ? "true" : undefined}
                  className={
                    isSelected
                      ? "h-2 w-8 rounded-full bg-[var(--color-accent)] transition-all duration-300 motion-reduce:transition-none"
                      : "h-2 w-3 rounded-full bg-[var(--color-border)] transition-all duration-300 hover:bg-[var(--color-muted)] motion-reduce:transition-none"
                  }
                />
              );
            })}
          </div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--color-muted)]">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(total).padStart(2, "0")} · Drag, click or use arrow keys
          </p>
        </div>
      ) : null}
    </div>
  );
}
