"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Countdown } from "@/components/Countdown";
import { eventsContent } from "@/content/events";
import { siteContent } from "@/content/site";
import { sponsorsContent } from "@/content/sponsors";
import { teamContent } from "@/content/team";
import { setActiveShape, setHoverShape } from "@/lib/particle-store";
import {
  getNavSceneByPanel,
  parsePanelParam,
  type NavSceneItem,
  type PanelId,
  type SceneId,
} from "@/lib/scenes";
import { BootLine } from "./BootLine";
import { HudFrame } from "./HudFrame";
import { LeftNav } from "./LeftNav";
import { PanelShell } from "./PanelShell";
import { PreviewCard } from "./PreviewCard";
import { SocialRail } from "./SocialRail";
import { SpeedLinesBurst } from "./SpeedLinesBurst";

const ParticleCanvas = dynamic(() => import("../scene/ParticleCanvas"), {
  ssr: false,
});

const INTRO_STORAGE_KEY = "metallum_intro_seen";
const FORCE_3D_STORAGE_KEY = "metallum_force_3d";

interface NavigatorWithConnection extends Navigator {
  connection?: {
    saveData?: boolean;
  };
}

const SUMMARIES: Record<SceneId, string> = {
  home: siteContent.shortIntro,
  about: siteContent.about.intro,
  events: eventsContent.intro,
  sponsors: sponsorsContent.intro,
  team: teamContent.intro,
  accommodation: siteContent.accommodation.intro,
};

function computeDesktopOffsetX(
  panelOpen: boolean,
  viewportWidth: number
): number {
  if (!panelOpen || viewportWidth < 1024) return 0;
  const panelWidth = Math.min(560, viewportWidth - 220);
  const occupiedRightEdge = 220 + panelWidth;
  return occupiedRightEdge / 2;
}

function isWebGLSupported(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

function parsePanelFromLocation(): PanelId | null {
  const params = new URLSearchParams(window.location.search);
  const values = params.getAll("panel");
  if (values.length !== 1) return null;
  return parsePanelParam(values[0]);
}

export function HomeExperience({
  initialPanel = null,
}: {
  initialPanel?: PanelId | null;
}) {
  const [mounted, setMounted] = useState(false);
  const [webglSupported, setWebglSupported] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [saveData, setSaveData] = useState(false);
  const [force3d, setForce3d] = useState(false);
  const [canvasError, setCanvasError] = useState(false);
  const [introActive, setIntroActive] = useState(false);
  const [debugParticles, setDebugParticles] = useState(false);
  const [activePanel, setActivePanel] = useState<PanelId | null>(initialPanel);
  const [hoverItem, setHoverItem] = useState<NavSceneItem | null>(null);
  const [hoverTop, setHoverTop] = useState<number | null>(null);
  const [viewportWidth, setViewportWidth] = useState<number>(1280);
  const [burstId, setBurstId] = useState(0);

  const navLinkRefs = useRef<Partial<Record<SceneId, HTMLAnchorElement | null>>>(
    {}
  );
  const baseTitleRef = useRef<string | null>(null);

  useEffect(() => {
    const initialScene = getNavSceneByPanel(initialPanel);
    setActiveShape(initialScene.shape);

    let introTimer: number | null = null;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const rafId = window.requestAnimationFrame(() => {
      const nav = navigator as NavigatorWithConnection;
      const isSaveData = Boolean(nav.connection?.saveData);
      const isReduced = motionQuery.matches;
      const hasWebgl = isWebGLSupported();

      let savedForce3d = false;
      try {
        savedForce3d =
          window.sessionStorage.getItem(FORCE_3D_STORAGE_KEY) === "1";
      } catch {
        savedForce3d = false;
      }

      const canRunCanvas =
        hasWebgl && !isSaveData && (!isReduced || savedForce3d);

      let shouldRunIntro = false;
      if (canRunCanvas && !isReduced && initialPanel === null) {
        try {
          if (window.sessionStorage.getItem(INTRO_STORAGE_KEY) !== "1") {
            window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
            shouldRunIntro = true;
          }
        } catch {
          shouldRunIntro = false;
        }
      }

      setWebglSupported(hasWebgl);
      setSaveData(isSaveData);
      setReducedMotion(isReduced);
      setForce3d(savedForce3d);
      setIntroActive(shouldRunIntro);
      setDebugParticles(
        process.env.NODE_ENV === "development" &&
          new URLSearchParams(window.location.search).get("debug") ===
            "particles"
      );
      setViewportWidth(window.innerWidth);
      setMounted(true);

      if (shouldRunIntro) {
        introTimer = window.setTimeout(() => {
          setIntroActive(false);
        }, 1550);
      }
    });

    function handleMotionChange(event: MediaQueryListEvent) {
      setReducedMotion(event.matches);
    }

    function handleResize() {
      setViewportWidth(window.innerWidth);
    }

    function handlePopState() {
      const nextPanel = parsePanelFromLocation();
      setActivePanel(nextPanel);
      setHoverItem(null);
      setHoverTop(null);
      setHoverShape(null);
      setActiveShape(getNavSceneByPanel(nextPanel).shape);
    }

    motionQuery.addEventListener("change", handleMotionChange);
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (introTimer !== null) {
        window.clearTimeout(introTimer);
      }
      motionQuery.removeEventListener("change", handleMotionChange);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [initialPanel]);

  useEffect(() => {
    if (baseTitleRef.current === null) {
      baseTitleRef.current = document.title;
    }

    if (activePanel) {
      const item = getNavSceneByPanel(activePanel);
      document.title = `${item.label} | ${siteContent.edition}`;
    } else if (baseTitleRef.current) {
      document.title = baseTitleRef.current;
    }
  }, [activePanel]);

  const handleSelect = useCallback(
    (item: NavSceneItem) => {
      const nextPanel = item.panel;
      if (nextPanel !== null && nextPanel !== activePanel) {
        setBurstId((prev) => prev + 1);
      }
      setActivePanel(nextPanel);
      setHoverShape(null);
      setActiveShape(item.shape);

      const url = new URL(window.location.href);
      if (nextPanel) {
        url.searchParams.set("panel", nextPanel);
      } else {
        url.searchParams.delete("panel");
      }
      window.history.pushState(
        { panel: nextPanel },
        "",
        `${url.pathname}${url.search}`
      );
    },
    [activePanel]
  );

  const handleClosePanel = useCallback(() => {
    const closingId: SceneId = activePanel ?? "home";
    setActivePanel(null);
    setHoverShape(null);
    setActiveShape("wordmark");

    const url = new URL(window.location.href);
    url.searchParams.delete("panel");
    window.history.pushState({ panel: null }, "", `${url.pathname}${url.search}`);

    window.requestAnimationFrame(() => {
      navLinkRefs.current[closingId]?.focus();
    });
  }, [activePanel]);

  const handleHoverPreview = useCallback(
    (item: NavSceneItem | null, anchorTop: number | null) => {
      setHoverItem(item);
      setHoverTop(anchorTop);

      if (activePanel !== null) {
        return;
      }
      setHoverShape(item ? item.shape : null);
    },
    [activePanel]
  );

  const handleCanvasError = useCallback(() => {
    setCanvasError(true);
    setIntroActive(false);
  }, []);

  const handleToggle3d = useCallback(() => {
    const next = !force3d;
    setForce3d(next);
    if (next) {
      setIntroActive(false);
    }
    try {
      if (next) {
        window.sessionStorage.setItem(FORCE_3D_STORAGE_KEY, "1");
      } else {
        window.sessionStorage.removeItem(FORCE_3D_STORAGE_KEY);
      }
    } catch {
      return;
    }
  }, [force3d]);

  const isMobileDimmed = activePanel !== null && viewportWidth < 1024;
  const offsetX = computeDesktopOffsetX(activePanel !== null, viewportWidth);
  const activeItem = activePanel ? getNavSceneByPanel(activePanel) : null;

  const canRender3d =
    mounted &&
    webglSupported &&
    !saveData &&
    !canvasError &&
    (!reducedMotion || force3d);
  const showFallbackImage = mounted && !canRender3d;
  const canOffer3dToggle =
    mounted &&
    webglSupported &&
    !saveData &&
    !canvasError &&
    (reducedMotion || force3d);
  const fallbackReason = !webglSupported
    ? "no-webgl"
    : saveData
      ? "save-data"
      : canvasError
        ? "webgl-error"
        : reducedMotion && !force3d
          ? "reduced-motion"
          : "none";
  const debugShape =
    hoverItem && activePanel === null
      ? hoverItem.shape
      : activeItem
        ? activeItem.shape
        : "wordmark";

  return (
    <div className="relative min-h-[calc(100vh-7.5rem)]">
      {showFallbackImage ? (
        <div
          className={
            isMobileDimmed
              ? "pointer-events-none fixed inset-0 z-0 opacity-25 transition-opacity duration-300"
              : "pointer-events-none fixed inset-0 z-0 opacity-100 transition-opacity duration-300"
          }
        >
          <div
            style={
              offsetX > 0 ? { transform: `translateX(${offsetX}px)` } : undefined
            }
            className="relative flex h-full w-full items-center justify-center transition-transform duration-300 motion-reduce:transform-none"
          >
            <div className="relative h-[55vh] w-full max-w-[1100px] -translate-y-12 sm:-translate-y-16">
              <Image
                src={siteContent.stage.fallbackImage}
                alt={siteContent.stage.fallbackAlt}
                fill
                priority
                sizes="(max-width: 1100px) 100vw, 1100px"
                className="object-contain opacity-90"
              />
            </div>
          </div>
        </div>
      ) : canRender3d ? (
        <div
          aria-hidden="true"
          className={
            isMobileDimmed
              ? "pointer-events-none fixed inset-0 z-0 opacity-25 transition-opacity duration-300"
              : "pointer-events-none fixed inset-0 z-0 opacity-100 transition-opacity duration-300"
          }
        >
          <ParticleCanvas
            offsetX={offsetX}
            showStats={debugParticles}
            intro={introActive}
            onError={handleCanvasError}
          />
        </div>
      ) : null}

      <HudFrame />
      <SpeedLinesBurst burstId={burstId} />

      {process.env.NODE_ENV === "development" &&
      debugParticles &&
      showFallbackImage ? (
        <div className="pointer-events-none fixed bottom-2 right-3 z-40 font-mono text-[11px] text-[var(--color-muted)]">
          0 FPS · 0 PTS · SHAPE: {debugShape} · FALLBACK: {fallbackReason}
        </div>
      ) : null}

      {canOffer3dToggle ? (
        <div className="absolute bottom-0 left-14 z-20 sm:bottom-2 sm:left-20">
          <button
            type="button"
            aria-pressed={force3d}
            aria-label={siteContent.stage.toggle3dAriaLabel}
            onClick={handleToggle3d}
            className={
              force3d
                ? "inline-flex min-h-11 items-center font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-accent)] transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                : "inline-flex min-h-11 items-center font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)] transition-colors duration-150 hover:text-[var(--color-accent)] focus-visible:text-[var(--color-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
            }
          >
            {force3d
              ? siteContent.stage.toggle3dOnLabel
              : siteContent.stage.toggle3dOffLabel}
          </button>
        </div>
      ) : null}

      <section
        aria-label={siteContent.stage.hiddenHeading}
        className="relative z-10 flex min-h-[calc(100vh-7.5rem)] flex-col items-center justify-end pb-16 pl-6 pr-14 pt-10 text-center sm:px-16 sm:pb-12 lg:px-[240px] lg:pb-8"
      >
        <h1 className="sr-only">{siteContent.stage.hiddenHeading}</h1>

        <div
          className={
            activePanel === null
              ? "flex w-full max-w-[460px] flex-col items-center gap-3.5 opacity-100 transition-opacity duration-200"
              : "pointer-events-none flex w-full max-w-[460px] flex-col items-center gap-3.5 opacity-0 transition-opacity duration-200"
          }
        >
          <BootLine text={siteContent.stage.bootLine} active={introActive} />

          <p className="font-mono text-[12px] tracking-wide text-[var(--color-muted)] sm:text-[13px]">
            {siteContent.edition} · {siteContent.dateRangeDisplay} ·{" "}
            {siteContent.venue}
          </p>

          <Countdown
            targetIso={siteContent.startDateIso}
            heading={siteContent.waiting.countdownHeading}
            liveMessage={siteContent.waiting.liveMessage}
            tbaNote={siteContent.waiting.tbaCountdownNote}
            labels={{
              days: siteContent.waiting.days,
              hours: siteContent.waiting.hours,
              minutes: siteContent.waiting.minutes,
              seconds: siteContent.waiting.seconds,
            }}
          />

          <p className="font-mono text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text)]">
            {siteContent.stage.registrationPending}
          </p>

          <p className="inline-flex items-center gap-1.5 pt-2 font-mono text-[12px] text-[var(--color-muted)]">
            <span>{siteContent.stage.scrollHint}</span>
            <span aria-hidden="true">↓</span>
          </p>
        </div>
      </section>

      <LeftNav
        activePanel={activePanel}
        onSelect={handleSelect}
        onHoverPreview={handleHoverPreview}
        navLinkRefs={navLinkRefs}
      />

      <SocialRail />

      <PreviewCard
        item={hoverItem}
        summary={hoverItem ? SUMMARIES[hoverItem.id] : ""}
        topOffset={hoverTop}
      />

      <PanelShell
        activePanel={activePanel}
        item={activeItem}
        summary={activeItem ? SUMMARIES[activeItem.id] : ""}
        onClose={handleClosePanel}
      />
    </div>
  );
}
