"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import dynamic from "next/dynamic";
import { Countdown } from "@/components/Countdown";
import { HudFrame } from "@/components/home/HudFrame";
import { LeftNav, StageMenuButton } from "@/components/home/LeftNav";
import {
  PanelShell,
  type LivePanelSectionsProp,
} from "@/components/home/PanelShell";
import { PreviewCard } from "@/components/home/PreviewCard";
import { SocialRail } from "@/components/home/SocialRail";
import { SpeedLinesBurst } from "@/components/home/SpeedLinesBurst";
import { eventsContent, type EventItem } from "@/content/events";
import { siteContent } from "@/content/site";
import { sponsorsContent } from "@/content/sponsors";
import { teamContent } from "@/content/team";
import { setActiveShape, setHoverShape } from "@/lib/particle-store";
import { useTheme } from "@/lib/use-theme";
import {
  getNavSceneByPanel,
  NAV_SCENES,
  parsePanelParam,
  type NavSceneItem,
  type PanelId,
  type SceneId,
} from "@/lib/scenes";
import { LabSmokeWipe } from "./LabSmokeWipe";
import { LabVideoStage } from "./LabVideoStage";
import { SunThemeToggle } from "./SunThemeToggle";

const ParticleCanvas = dynamic(() => import("../scene/ParticleCanvas"), {
  ssr: false,
});

const FORCE_3D_STORAGE_KEY = "metallum_force_3d";

interface NavigatorConnectionInfo {
  saveData?: boolean;
  effectiveType?: string;
  addEventListener?: (type: "change", listener: () => void) => void;
  removeEventListener?: (type: "change", listener: () => void) => void;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NavigatorConnectionInfo;
}

function getConstrainedNetwork(nav: NavigatorWithConnection): boolean {
  const conn = nav.connection;
  if (!conn) return false;
  return Boolean(
    conn.saveData ||
      conn.effectiveType === "slow-2g" ||
      conn.effectiveType === "2g"
  );
}

const SUMMARIES: Record<SceneId, string> = {
  home: siteContent.shortIntro,
  about: siteContent.about.intro,
  events: eventsContent.intro,
  sponsors: sponsorsContent.intro,
  team: teamContent.intro,
  accommodation: siteContent.accommodation.intro,
};

const INITIAL_LAB_STYLE = {
  "--lab-v-scale": "1",
  "--lab-v-y": "0%",
  "--lab-v-veil": "0.25",
  "--lab-a1-op": "1",
  "--lab-a1-y": "0px",
  "--lab-a3-op": "0",
  "--lab-s1-op": "0",
  "--lab-s1-x": "-110%",
  "--lab-s2-op": "0",
  "--lab-s2-x": "110%",
  "--lab-s3-op": "0",
  "--lab-s3-y": "100%",
  "--lab-s4-op": "0",
  "--lab-s4-x": "-80%",
  "--lab-c1-op": "0",
  "--lab-c1-y": "36px",
  "--lab-c2-op": "0",
  "--lab-c2-y": "40px",
  "--lab-c3-op": "0",
  "--lab-c3-y": "44px",
} as CSSProperties;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function segment(progress: number, start: number, end: number): number {
  if (end <= start) return 0;
  return clamp01((progress - start) / (end - start));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function applyScrollVars(el: HTMLElement, progress: number, reduced: boolean) {
  const p = clamp01(progress);

  if (reduced) {
    const showAct3 = p >= 0.45;
    el.style.setProperty("--lab-v-scale", "1");
    el.style.setProperty("--lab-v-y", "0%");
    el.style.setProperty("--lab-v-veil", "0");
    el.style.setProperty("--lab-a1-op", showAct3 ? "0" : "1");
    el.style.setProperty("--lab-a1-y", "0px");
    el.style.setProperty("--lab-a3-op", showAct3 ? "1" : "0");
    el.style.setProperty("--lab-s1-op", "0");
    el.style.setProperty("--lab-s2-op", "0");
    el.style.setProperty("--lab-s3-op", "0");
    el.style.setProperty("--lab-s4-op", "0");
    el.style.setProperty("--lab-c1-op", showAct3 ? "1" : "0");
    el.style.setProperty("--lab-c1-y", "0px");
    el.style.setProperty("--lab-c2-op", showAct3 ? "1" : "0");
    el.style.setProperty("--lab-c2-y", "0px");
    el.style.setProperty("--lab-c3-op", showAct3 ? "1" : "0");
    el.style.setProperty("--lab-c3-y", "0px");
    return;
  }

  const act1Fade = segment(p, 0.14, 0.32);
  const act1Op = 1 - act1Fade;
  const act1Y = -act1Fade * 56;
  const veil = 0.25 * (1 - segment(p, 0, 0.16));

  const smokeT = segment(p, 0.28, 0.52);
  const bell = Math.sin(smokeT * Math.PI);

  let videoScale = 1.0 + easeOutCubic(segment(p, 0, 0.35)) * 0.14;
  let videoY = 0;
  if (p > 0.4) {
    const settle = easeOutCubic(segment(p, 0.4, 0.65));
    videoScale = 1.14 - settle * 0.08;
    videoY = -3 * settle;
  }

  const a3Op = easeOutCubic(segment(p, 0.46, 0.58));
  const c1 = easeOutCubic(segment(p, 0.48, 0.62));
  const c2 = easeOutCubic(segment(p, 0.54, 0.68));
  const c3 = easeOutCubic(segment(p, 0.6, 0.74));

  el.style.setProperty("--lab-v-scale", videoScale.toFixed(4));
  el.style.setProperty("--lab-v-y", `${videoY.toFixed(3)}%`);
  el.style.setProperty("--lab-v-veil", veil.toFixed(3));
  el.style.setProperty("--lab-a1-op", act1Op.toFixed(3));
  el.style.setProperty("--lab-a1-y", `${act1Y.toFixed(1)}px`);
  el.style.setProperty("--lab-a3-op", a3Op.toFixed(3));
  el.style.setProperty("--lab-s1-op", (bell * 0.96).toFixed(3));
  el.style.setProperty("--lab-s1-x", `${(-100 + smokeT * 200).toFixed(2)}%`);
  el.style.setProperty("--lab-s2-op", (bell * 0.92).toFixed(3));
  el.style.setProperty("--lab-s2-x", `${(100 - smokeT * 200).toFixed(2)}%`);
  el.style.setProperty("--lab-s3-op", (bell * 0.78).toFixed(3));
  el.style.setProperty("--lab-s3-y", `${(75 - smokeT * 150).toFixed(2)}%`);
  el.style.setProperty("--lab-s4-op", (bell * 0.85).toFixed(3));
  el.style.setProperty("--lab-s4-x", `${(-70 + smokeT * 150).toFixed(2)}%`);
  el.style.setProperty("--lab-c1-op", c1.toFixed(3));
  el.style.setProperty("--lab-c1-y", `${((1 - c1) * 32).toFixed(1)}px`);
  el.style.setProperty("--lab-c2-op", c2.toFixed(3));
  el.style.setProperty("--lab-c2-y", `${((1 - c2) * 36).toFixed(1)}px`);
  el.style.setProperty("--lab-c3-op", c3.toFixed(3));
  el.style.setProperty("--lab-c3-y", `${((1 - c3) * 40).toFixed(1)}px`);
}

function resetMobileVars(el: HTMLElement) {
  el.style.setProperty("--lab-v-scale", "1");
  el.style.setProperty("--lab-v-y", "0%");
  el.style.setProperty("--lab-v-veil", "0");
  el.style.setProperty("--lab-a1-op", "1");
  el.style.setProperty("--lab-a1-y", "0px");
  el.style.setProperty("--lab-s1-op", "0");
  el.style.setProperty("--lab-s2-op", "0");
  el.style.setProperty("--lab-s3-op", "0");
  el.style.setProperty("--lab-s4-op", "0");
}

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

export function LabExperience({
  initialPanel = null,
  events = eventsContent.items,
  siteSections,
}: {
  initialPanel?: PanelId | null;
  events?: EventItem[];
  siteSections?: LivePanelSectionsProp;
}) {
  const summaries: Record<SceneId, string> = {
    ...SUMMARIES,
    sponsors: siteSections?.sponsors.intro ?? SUMMARIES.sponsors,
    team: siteSections?.team.intro ?? SUMMARIES.team,
    accommodation: siteSections?.accommodation.intro ?? SUMMARIES.accommodation,
  };
  const [mounted, setMounted] = useState(false);
  const [webglSupported, setWebglSupported] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [constrainedNetwork, setConstrainedNetwork] = useState(false);
  const [force3d, setForce3d] = useState(false);
  const [particlesPreferred, setParticlesPreferred] = useState(true);
  const [videoOverride, setVideoOverride] = useState<boolean | null>(null);
  const { isLight: isLightTheme, toggleTheme: handleToggleTheme } = useTheme();
  const [canvasError, setCanvasError] = useState(false);
  const [activePanel, setActivePanel] = useState<PanelId | null>(initialPanel);
  const [hoverItem, setHoverItem] = useState<NavSceneItem | null>(null);
  const [hoverTop, setHoverTop] = useState<number | null>(null);
  const [viewportWidth, setViewportWidth] = useState<number>(1280);
  const [burstId, setBurstId] = useState(0);
  const [activeAct, setActiveAct] = useState<1 | 2 | 3>(1);
  const [isPastStage, setIsPastStage] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const navLinkRefs = useRef<Partial<Record<SceneId, HTMLAnchorElement | null>>>(
    {}
  );
  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const baseTitleRef = useRef<string | null>(null);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const initialScene = getNavSceneByPanel(initialPanel);
    setActiveShape(initialScene.shape);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nav = navigator as NavigatorWithConnection;

    const rafId = window.requestAnimationFrame(() => {
      const isConstrained = getConstrainedNetwork(nav);
      const isReduced = motionQuery.matches;
      const hasWebgl = isWebGLSupported();

      let savedForce3d = false;
      try {
        savedForce3d =
          window.sessionStorage.getItem(FORCE_3D_STORAGE_KEY) === "1";
      } catch {
        savedForce3d = false;
      }

      reducedMotionRef.current = isReduced;
      setWebglSupported(hasWebgl);
      setConstrainedNetwork(isConstrained);
      setReducedMotion(isReduced);
      setForce3d(savedForce3d);
      setViewportWidth(window.innerWidth);
      setMounted(true);
    });

    function handleMotionChange(event: MediaQueryListEvent) {
      reducedMotionRef.current = event.matches;
      setReducedMotion(event.matches);
    }

    function handleConnectionChange() {
      setConstrainedNetwork(
        getConstrainedNetwork(navigator as NavigatorWithConnection)
      );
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
    nav.connection?.addEventListener?.("change", handleConnectionChange);
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.cancelAnimationFrame(rafId);
      motionQuery.removeEventListener("change", handleMotionChange);
      nav.connection?.removeEventListener?.("change", handleConnectionChange);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [initialPanel]);

  useEffect(() => {
    if (!mounted) return;

    let scrollRaf = 0;

    function updateProgress() {
      scrollRaf = 0;
      const track = trackRef.current;
      const stage = viewportRef.current;
      if (!track || !stage) return;

      const isDesktop = window.innerWidth >= 1024;
      if (!isDesktop) {
        resetMobileVars(stage);
        setActiveAct(1);
        const stageRect = stage.getBoundingClientRect();
        const mobilePast = stageRect.bottom <= 60;
        setIsPastStage((prev) => (prev === mobilePast ? prev : mobilePast));
        return;
      }

      const rect = track.getBoundingClientRect();
      const maxScroll = Math.max(track.offsetHeight - window.innerHeight, 1);
      const scrolled = Math.max(0, -rect.top);
      const p = clamp01(scrolled / maxScroll);

      applyScrollVars(stage, p, reducedMotionRef.current);

      const nextPast = p >= 0.99;
      setIsPastStage((prev) => (prev === nextPast ? prev : nextPast));

      const nextAct: 1 | 2 | 3 = p < 0.34 ? 1 : p < 0.46 ? 2 : 3;
      setActiveAct((prev) => (prev === nextAct ? prev : nextAct));
    }

    function handleScroll() {
      if (scrollRaf === 0) {
        scrollRaf = window.requestAnimationFrame(updateProgress);
      }
    }

    updateProgress();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      if (scrollRaf !== 0) window.cancelAnimationFrame(scrollRaf);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [mounted, reducedMotion]);

  useEffect(() => {
    if (baseTitleRef.current === null) {
      baseTitleRef.current = document.title;
    }

    if (activePanel) {
      const item = getNavSceneByPanel(activePanel);
      document.title = `${item.label} | ${siteContent.labStage.metadataTitle}`;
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
  }, []);

  const isConstrainedOrReduced = reducedMotion || constrainedNetwork;

  const handleToggle3d = useCallback(() => {
    if (isConstrainedOrReduced) {
      const next = !force3d;
      setForce3d(next);
      setParticlesPreferred(next);
      try {
        if (next) {
          window.sessionStorage.setItem(FORCE_3D_STORAGE_KEY, "1");
        } else {
          window.sessionStorage.removeItem(FORCE_3D_STORAGE_KEY);
        }
      } catch {
        return;
      }
    } else {
      setParticlesPreferred((prev) => !prev);
    }
  }, [isConstrainedOrReduced, force3d]);

  const handleToggleVideo = useCallback(() => {
    setVideoOverride((prev) => !(prev !== null ? prev : !isConstrainedOrReduced));
  }, [isConstrainedOrReduced]);

  const handleOpenPanelById = useCallback(
    (panelId: "about" | "events" | "accommodation") => {
      const navItem = NAV_SCENES.find((entry) => entry.panel === panelId);
      if (navItem) {
        handleSelect(navItem);
      }
    },
    [handleSelect]
  );

  const isMobileDimmed = activePanel !== null && viewportWidth < 1024;
  const offsetX = computeDesktopOffsetX(activePanel !== null, viewportWidth);
  const activeItem = activePanel ? getNavSceneByPanel(activePanel) : null;

  const canRenderParticles =
    mounted &&
    webglSupported &&
    !canvasError &&
    particlesPreferred &&
    (!isConstrainedOrReduced || force3d);

  const is3dOn = canRenderParticles;
  const canToggle3d = mounted && webglSupported && !canvasError;
  const effectiveVideoEnabled =
    mounted &&
    (videoOverride !== null ? videoOverride : !isConstrainedOrReduced);
  const useStaticVideoFallback = !mounted || !effectiveVideoEnabled;

  return (
    <div ref={trackRef} className="relative w-full lg:min-h-[320vh]">
      <div
        ref={viewportRef}
        style={INITIAL_LAB_STYLE}
        className="relative flex min-h-[100svh] w-full flex-col justify-between pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] lg:sticky lg:top-0 lg:h-[100svh] lg:overflow-hidden"
      >
        <LabVideoStage
          heroVideoUrl={siteContent.labStage.heroVideoUrl}
          heroPosterUrl={siteContent.labStage.heroPosterUrl}
          fallbackPosterUrl={siteContent.stage.fallbackImage}
          posterAlt={siteContent.stage.fallbackAlt}
          videoEnabled={effectiveVideoEnabled}
          useStaticFallback={useStaticVideoFallback}
          isPastStage={isPastStage}
          offsetX={offsetX}
        />

        {canRenderParticles ? (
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
              showStats={false}
              intro={false}
              onError={handleCanvasError}
            />
          </div>
        ) : null}

        <LabSmokeWipe />
        <HudFrame />
        <SpeedLinesBurst burstId={burstId} />

        <div className="relative z-20 flex w-full items-center justify-between gap-2 px-5 pt-2 sm:px-6 lg:justify-end lg:px-6 lg:pt-4">
          <StageMenuButton
            buttonRef={mobileTriggerRef}
            onClick={() => setMobileMenuOpen(true)}
            expanded={mobileMenuOpen}
          />
          <SunThemeToggle
            isLight={isLightTheme}
            onToggle={handleToggleTheme}
            lightLabel={siteContent.labStage.controls.sunToLightLabel}
            darkLabel={siteContent.labStage.controls.sunToDarkLabel}
          />
        </div>

        <section
          aria-label={siteContent.stage.hiddenHeading}
          style={{
            opacity: activePanel === null ? "var(--lab-a1-op, 1)" : "0",
            transform: "translate3d(0, var(--lab-a1-y, 0px), 0)",
          }}
          className={
            activeAct === 1 && activePanel === null
              ? "relative z-20 flex w-full flex-1 flex-col items-center justify-center gap-3 px-4 py-4 text-center sm:gap-4 md:px-16 lg:pl-[240px] lg:pr-20"
              : "pointer-events-none relative z-20 flex w-full flex-1 flex-col items-center justify-center gap-3 px-4 py-4 text-center sm:gap-4 md:px-16 lg:pl-[240px] lg:pr-20"
          }
        >
          <div className="flex w-full min-w-0 max-w-[520px] flex-col items-center gap-3 sm:gap-4">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
              {siteContent.labStage.tagline}
            </p>

            <h1 className="font-display text-[clamp(2.5rem,11vw,4.5rem)] font-bold uppercase leading-[0.9] tracking-tight text-[var(--color-text)]">
              {siteContent.eventName}{" "}
              <span className="text-[var(--color-accent)]">8.0</span>
            </h1>

            <p className="hud-wrap-anywhere max-w-full font-mono text-[clamp(0.68rem,2.8vw,0.82rem)] tracking-wide text-[var(--color-muted)]">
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

            <div className="pt-1">
              <button
                type="button"
                onClick={() => handleOpenPanelById("events")}
                className="btn-3d-primary inline-flex min-h-11 max-w-full items-center whitespace-normal px-6 py-2.5 text-center font-mono text-[13px] font-semibold uppercase tracking-wider text-[var(--color-accent-text)]"
              >
                {siteContent.labStage.ctaLabel}
              </button>
            </div>
          </div>
        </section>

        <section
          aria-label="Forge overview"
          style={{
            opacity: activePanel === null ? "var(--lab-a3-op, 0)" : "0",
          }}
          className={
            activeAct === 3 && activePanel === null
              ? "hidden lg:absolute lg:inset-0 lg:z-20 lg:flex lg:flex-col lg:items-center lg:justify-center lg:pb-14 lg:pl-[240px] lg:pr-20 lg:pt-16"
              : "pointer-events-none hidden lg:absolute lg:inset-0 lg:z-20 lg:flex lg:flex-col lg:items-center lg:justify-center lg:pb-14 lg:pl-[240px] lg:pr-20 lg:pt-16"
          }
        >
          <div className="grid w-full max-w-[900px] grid-cols-3 gap-4">
            {siteContent.labStage.cards.map((card, index) => {
              const cardIdx = index + 1;
              return (
                <button
                  key={card.code}
                  type="button"
                  onClick={() => handleOpenPanelById(card.panel)}
                  style={{
                    opacity: `var(--lab-c${cardIdx}-op, 0)`,
                    transform: `translate3d(0, var(--lab-c${cardIdx}-y, 36px), 0)`,
                  }}
                  className="group block text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                >
                  <span className="hud-card-clip block h-full bg-[var(--color-border)] p-[1px] transition-colors duration-150 group-hover:bg-[var(--color-accent)]">
                    <span className="hud-card-clip flex h-full flex-col justify-between gap-3 bg-[var(--color-surface)] p-5">
                      <span className="space-y-2">
                        <span className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold tracking-wider text-[var(--color-accent)]">
                            {card.code} / {card.tag}
                          </span>
                          <span
                            aria-hidden="true"
                            className="font-mono text-[12px] text-[var(--color-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--color-accent)]"
                          >
                            →
                          </span>
                        </span>
                        <span className="block font-display text-[26px] font-bold uppercase leading-none text-[var(--color-text)]">
                          {card.title}
                        </span>
                        <span className="line-clamp-3 block text-[13px] leading-snug text-[var(--color-muted)]">
                          {card.summary}
                        </span>
                      </span>

                      <span className="block border-t border-[var(--color-border)] pt-2.5 font-mono text-[11px] text-[var(--color-muted)]">
                        {card.meta}
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="relative z-20 flex w-full flex-col items-center gap-2.5 px-4 pb-2 md:px-16 lg:pl-[240px] lg:pr-20">
          <SocialRail />

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-[11px] lg:fixed lg:bottom-3 lg:left-20 lg:z-20">
            <span className="text-[var(--color-muted)] lg:hidden">
              {siteContent.stage.hudVersion}
            </span>

            {canToggle3d ? (
              <button
                type="button"
                aria-pressed={is3dOn}
                aria-label={siteContent.labStage.controls.particlesAriaLabel}
                onClick={handleToggle3d}
                className={
                  is3dOn
                    ? "inline-flex min-h-11 items-center font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-accent)] transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                    : "inline-flex min-h-11 items-center font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)] transition-colors duration-150 hover:text-[var(--color-accent)] focus-visible:text-[var(--color-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                }
              >
                {is3dOn
                  ? siteContent.labStage.controls.particlesOnLabel
                  : siteContent.labStage.controls.particlesOffLabel}
              </button>
            ) : null}

            <button
              type="button"
              aria-pressed={effectiveVideoEnabled}
              aria-label={siteContent.labStage.controls.videoAriaLabel}
              onClick={handleToggleVideo}
              className={
                effectiveVideoEnabled
                  ? "inline-flex min-h-11 items-center font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-accent)] transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                  : "inline-flex min-h-11 items-center font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)] transition-colors duration-150 hover:text-[var(--color-accent)] focus-visible:text-[var(--color-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
              }
            >
              {effectiveVideoEnabled
                ? siteContent.labStage.controls.videoOnLabel
                : siteContent.labStage.controls.videoOffLabel}
            </button>
          </div>

          <p className="hud-wrap-anywhere inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 text-center font-mono text-[11px] text-[var(--color-muted)] sm:text-[12px]">
            <span>{siteContent.labStage.scrollCue}</span>
            <span aria-hidden="true">↓</span>
          </p>
        </div>

        <LeftNav
          activePanel={activePanel}
          onSelect={handleSelect}
          onHoverPreview={handleHoverPreview}
          navLinkRefs={navLinkRefs}
          mobileOpen={mobileMenuOpen}
          onMobileOpenChange={setMobileMenuOpen}
          mobileTriggerRef={mobileTriggerRef}
          hideTrigger
        />

        <PreviewCard
          item={hoverItem}
          summary={hoverItem ? summaries[hoverItem.id] : ""}
          topOffset={hoverTop}
        />

        <PanelShell
          activePanel={activePanel}
          item={activeItem}
          summary={activeItem ? summaries[activeItem.id] : ""}
          events={events}
          siteSections={siteSections}
          onClose={handleClosePanel}
        />
      </div>

      <section
        aria-label="Forge overview"
        className="relative z-20 flex flex-col gap-4 bg-[var(--color-bg)] px-4 py-10 lg:hidden"
      >
        {siteContent.labStage.cards.map((card) => (
          <button
            key={card.code}
            type="button"
            onClick={() => handleOpenPanelById(card.panel)}
            className="group block w-full min-w-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
          >
            <span className="hud-card-clip block h-full bg-[var(--color-border)] p-[1px] transition-colors duration-150 group-hover:bg-[var(--color-accent)]">
              <span className="hud-card-clip flex h-full flex-col justify-between gap-2.5 bg-[var(--color-surface)] p-4">
                <span className="space-y-1.5">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold tracking-wider text-[var(--color-accent)]">
                      {card.code} / {card.tag}
                    </span>
                    <span
                      aria-hidden="true"
                      className="font-mono text-[12px] text-[var(--color-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--color-accent)]"
                    >
                      →
                    </span>
                  </span>
                  <span className="block font-display text-[24px] font-bold uppercase leading-none text-[var(--color-text)]">
                    {card.title}
                  </span>
                  <span className="block text-[14px] leading-snug text-[var(--color-muted)]">
                    {card.summary}
                  </span>
                </span>

                <span className="block border-t border-[var(--color-border)] pt-2 font-mono text-[11px] text-[var(--color-muted)]">
                  {card.meta}
                </span>
              </span>
            </span>
          </button>
        ))}
      </section>
    </div>
  );
}
