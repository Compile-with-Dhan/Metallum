"use client";

import { useEffect, useState } from "react";
import { SCENES, type SceneDefinition } from "@/lib/scenes";

interface SceneHudProps {
  activeScene: SceneDefinition;
}

export function SceneHud({ activeScene }: SceneHudProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const currentNum = String(activeScene.index + 1).padStart(2, "0");
  const totalNum = String(SCENES.length).padStart(2, "0");

  useEffect(() => {
    if (!menuOpen) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <>
      <nav
        aria-label="Scene navigation"
        className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 lg:flex"
      >
        {SCENES.map((item) => {
          const isActive = item.id === activeScene.id;
          return (
            <a
              key={item.id}
              href={item.anchor}
              aria-current={isActive ? "location" : undefined}
              className={
                isActive
                  ? "group flex items-center gap-2.5 font-mono text-[12px] font-semibold tracking-wider text-[var(--color-accent)]"
                  : "group flex items-center gap-2.5 font-mono text-[12px] tracking-wider text-[var(--color-muted)] hover:text-[var(--color-text)]"
              }
            >
              <span>{item.label}</span>
              <span
                aria-hidden="true"
                className={
                  isActive
                    ? "h-4 w-0.5 bg-[var(--color-accent)]"
                    : "h-2.5 w-0.5 bg-[var(--color-border)] group-hover:bg-[var(--color-text)]"
                }
              />
            </a>
          );
        })}
      </nav>

      <div className="fixed right-4 top-20 z-30 flex items-center gap-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-expanded={menuOpen}
          aria-controls="scene-mobile-hud"
          className="inline-flex min-h-11 items-center gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-mono text-[12px] font-semibold text-[var(--color-text)]"
        >
          <span className="text-[var(--color-accent)]">
            SCENE {currentNum} / {totalNum}
          </span>
          <span aria-hidden="true" className="text-[var(--color-muted)]">
            ▾
          </span>
        </button>
      </div>

      {menuOpen ? (
        <div
          id="scene-mobile-hud"
          role="dialog"
          aria-modal="true"
          aria-label="Scene menu"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[var(--color-bg)] p-6 lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
            <span className="font-mono text-[12px] font-semibold text-[var(--color-accent)]">
              SCENE {currentNum} / {totalNum}
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="min-h-11 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 font-mono text-[12px] font-semibold text-[var(--color-text)]"
            >
              CLOSE
            </button>
          </div>

          <nav aria-label="Full screen scene links" className="my-auto">
            <ul className="space-y-4">
              {SCENES.map((item) => {
                const isActive = item.id === activeScene.id;
                return (
                  <li key={item.id}>
                    <a
                      href={item.anchor}
                      onClick={() => setMenuOpen(false)}
                      aria-current={isActive ? "location" : undefined}
                      className={
                        isActive
                          ? "block font-display text-[36px] font-bold uppercase leading-none text-[var(--color-accent)]"
                          : "block font-display text-[36px] font-bold uppercase leading-none text-[var(--color-text)] hover:text-[var(--color-accent)]"
                      }
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <p className="font-mono text-[12px] text-[var(--color-muted)]">
            SELECT A SCENE TO JUMP
          </p>
        </div>
      ) : null}
    </>
  );
}
