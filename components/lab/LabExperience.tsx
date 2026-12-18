"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { type LivePanelSectionsProp } from "@/components/home/PanelShell";
import { PreviewCard } from "@/components/home/PreviewCard";
import { SpeedLinesBurst } from "@/components/home/SpeedLinesBurst";
import { eventsContent, type EventItem } from "@/content/events";
import { siteContent } from "@/content/site";
import { sponsorsContent } from "@/content/sponsors";
import { teamContent } from "@/content/team";
import {
  getNavSceneByPanel,
  NAV_SCENES,
  parsePanelParam,
  type NavSceneItem,
  type PanelId,
  type SceneId,
} from "@/lib/scenes";
import { useTheme } from "@/lib/use-theme";
import { LabCinemaHud } from "./LabCinemaHud";
import { LabCinemaStage } from "./LabCinemaStage";
import { LabCloudWipe } from "./LabCloudWipe";
import { LabHeroEmblem } from "./LabHeroEmblem";
import { LabPanelDrawer } from "./LabPanelDrawer";
import { LabPortalCards } from "./LabPortalCards";
import "./lab-cinema.css";

interface NavigatorConnectionInfo {
  saveData?: boolean;
  effectiveType?: string;
  downlink?: number;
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
      conn.effectiveType === "2g" ||
      conn.effectiveType === "3g" ||
      (typeof conn.downlink === "number" &&
        conn.downlink > 0 &&
        conn.downlink < 1.5)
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
  "--lab-px": "0px",
  "--lab-py": "0px",
  "--lab-tilt-x": "0deg",
  "--lab-tilt-y": "0deg",
  "--lab-s1-scale": "1",
  "--lab-s1-y": "0%",
  "--lab-s1-op": "1",
  "--lab-v-veil": "0.25",
  "--lab-wipe-op": "0",
  "--lab-s2-op": "0",
  "--lab-s2-scale": "1.06",
  "--lab-s2-y": "1.5%",
  "--lab-a1-op": "1",
  "--lab-a1-y": "0px",
  "--lab-a1-scale": "1",
  "--lab-title-track": "0.14em",
  "--lab-cards-op": "0",
  "--lab-cards-y": "110vh",
  "--lab-card-stagger-left": "0px",
  "--lab-card-stagger-center": "0px",
  "--lab-card-stagger-right": "0px",
  "--lab-outro-op": "0",
  "--lab-outro-y": "24px",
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

function applyCinemaVars(
  el: HTMLElement,
  p: number,
  pointer: { x: number; y: number },
  allowTilt: boolean,
  reduced: boolean
) {
  el.style.setProperty("--lab-px", `${(pointer.x * 10).toFixed(2)}px`);
  el.style.setProperty("--lab-py", `${(pointer.y * 8).toFixed(2)}px`);
  el.style.setProperty(
    "--lab-tilt-x",
    allowTilt ? `${(-pointer.y * 3.5).toFixed(2)}deg` : "0deg"
  );
  el.style.setProperty(
    "--lab-tilt-y",
    allowTilt ? `${(pointer.x * 4.5).toFixed(2)}deg` : "0deg"
  );

  if (reduced) {
    const showOutro = p >= 0.8;
    const showCards = p >= 0.44 && !showOutro;
    el.style.setProperty("--lab-s1-scale", "1");
    el.style.setProperty("--lab-s1-y", "0%");
    el.style.setProperty("--lab-s1-op", p >= 0.36 ? "0" : "1");
    el.style.setProperty("--lab-v-veil", "0");
    el.style.setProperty("--lab-wipe-op", "0");
    el.style.setProperty("--lab-s2-op", p >= 0.36 ? "1" : "0");
    el.style.setProperty("--lab-s2-scale", "1");
    el.style.setProperty("--lab-s2-y", "0%");
    el.style.setProperty("--lab-a1-op", p >= 0.36 ? "0" : "1");
    el.style.setProperty("--lab-a1-y", "0px");
    el.style.setProperty("--lab-a1-scale", "1");
    el.style.setProperty("--lab-title-track", "0.14em");
    el.style.setProperty("--lab-cards-op", showCards ? "1" : "0");
    el.style.setProperty("--lab-cards-y", "0vh");
    el.style.setProperty("--lab-card-stagger-left", "0px");
    el.style.setProperty("--lab-card-stagger-center", "0px");
    el.style.setProperty("--lab-card-stagger-right", "0px");
    el.style.setProperty("--lab-outro-op", showOutro ? "1" : "0");
    el.style.setProperty("--lab-outro-y", "0px");
    return;
  }

  const heroDissolve = easeOutCubic(segment(p, 0.06, 0.22));
  const titleSpread = easeOutCubic(segment(p, 0.04, 0.22));
  const s1Push = easeOutCubic(segment(p, 0, 0.365));
  const veil = 0.25 * (1 - segment(p, 0, 0.14));

  const inScene2 = p >= 0.36;
  const wipeIn = segment(p, 0.2, 0.34);
  const wipeOut = segment(p, 0.38, 0.48);
  const s2Pan = easeOutCubic(segment(p, 0.36, 0.92));

  let cardsY = 110;
  let cardsOp = 0;
  let staggerLeft = 18;
  let staggerCenter = 0;
  let staggerRight = 24;

  if (p >= 0.42 && p <= 0.84) {
    if (p < 0.6) {
      const enter = easeOutCubic(segment(p, 0.44, 0.6));
      cardsY = 105 * (1 - enter);
      cardsOp = clamp01(segment(p, 0.44, 0.52));
      staggerLeft = (1 - enter) * 28;
      staggerCenter = (1 - enter) * -12;
      staggerRight = (1 - enter) * 38;
    } else if (p <= 0.68) {
      cardsY = 0;
      cardsOp = 1;
      staggerLeft = 0;
      staggerCenter = 0;
      staggerRight = 0;
    } else {
      const exit = segment(p, 0.68, 0.82);
      const exitEase = exit * exit * (3 - 2 * exit);
      cardsY = -115 * exitEase;
      cardsOp = 1 - segment(p, 0.76, 0.82);
      staggerLeft = exitEase * -24;
      staggerCenter = exitEase * 10;
      staggerRight = exitEase * -34;
    }
  }

  const outroEnter = easeOutCubic(segment(p, 0.78, 0.88));

  el.style.setProperty("--lab-s1-scale", (1 + s1Push * 0.18).toFixed(4));
  el.style.setProperty("--lab-s1-y", `${(-s1Push * 2.5).toFixed(3)}%`);
  el.style.setProperty("--lab-s1-op", inScene2 ? "0" : "1");
  el.style.setProperty("--lab-v-veil", veil.toFixed(3));
  el.style.setProperty("--lab-wipe-op", (wipeIn * (1 - wipeOut)).toFixed(3));
  el.style.setProperty("--lab-s2-op", inScene2 ? "1" : "0");
  el.style.setProperty("--lab-s2-scale", (1.06 - s2Pan * 0.06).toFixed(4));
  el.style.setProperty("--lab-s2-y", `${((0.5 - s2Pan) * 3).toFixed(3)}%`);
  el.style.setProperty("--lab-a1-op", (1 - heroDissolve).toFixed(3));
  el.style.setProperty("--lab-a1-y", `${(-heroDissolve * 44).toFixed(1)}px`);
  el.style.setProperty(
    "--lab-a1-scale",
    (1 + heroDissolve * 0.12).toFixed(4)
  );
  el.style.setProperty(
    "--lab-title-track",
    `${(0.14 + titleSpread * 0.14).toFixed(3)}em`
  );
  el.style.setProperty("--lab-cards-op", cardsOp.toFixed(3));
  el.style.setProperty("--lab-cards-y", `${cardsY.toFixed(2)}vh`);
  el.style.setProperty("--lab-card-stagger-left", `${staggerLeft.toFixed(1)}px`);
  el.style.setProperty(
    "--lab-card-stagger-center",
    `${staggerCenter.toFixed(1)}px`
  );
  el.style.setProperty(
    "--lab-card-stagger-right",
    `${staggerRight.toFixed(1)}px`
  );
  el.style.setProperty("--lab-outro-op", outroEnter.toFixed(3));
  el.style.setProperty(
    "--lab-outro-y",
    `${((1 - outroEnter) * 24).toFixed(1)}px`
  );
}

function resetMobileVars(el: HTMLElement) {
  el.style.setProperty("--lab-px", "0px");
  el.style.setProperty("--lab-py", "0px");
  el.style.setProperty("--lab-tilt-x", "0deg");
  el.style.setProperty("--lab-tilt-y", "0deg");
  el.style.setProperty("--lab-s1-scale", "1");
  el.style.setProperty("--lab-s1-y", "0%");
  el.style.setProperty("--lab-s1-op", "1");
  el.style.setProperty("--lab-v-veil", "0.15");
  el.style.setProperty("--lab-wipe-op", "0");
  el.style.setProperty("--lab-s2-op", "0");
  el.style.setProperty("--lab-a1-op", "1");
  el.style.setProperty("--lab-a1-y", "0px");
  el.style.setProperty("--lab-a1-scale", "1");
  el.style.setProperty("--lab-title-track", "0.14em");
  el.style.setProperty("--lab-outro-op", "0");
  el.style.setProperty("--lab-outro-y", "24px");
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
  scene2VideoUrl = null,
  adminBar,
}: {
  initialPanel?: PanelId | null;
  events?: EventItem[];
  siteSections?: LivePanelSectionsProp;
  scene2VideoUrl?: string | null;
  adminBar?: ReactNode;
}) {
  const summaries: Record<SceneId, string> = {
    ...SUMMARIES,
    sponsors: siteSections?.sponsors.intro ?? SUMMARIES.sponsors,
    team: siteSections?.team.intro ?? SUMMARIES.team,
    accommodation: siteSections?.accommodation.intro ?? SUMMARIES.accommodation,
  };

  const [mounted, setMounted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [constrainedNetwork, setConstrainedNetwork] = useState(false);
  const [videoOverride, setVideoOverride] = useState<boolean | null>(null);
  const { isLight: isLightTheme, toggleTheme: handleToggleTheme } = useTheme();
  const [activePanel, setActivePanel] = useState<PanelId | null>(initialPanel);
  const [hoverItem, setHoverItem] = useState<NavSceneItem | null>(null);
  const [hoverTop, setHoverTop] = useState<number | null>(null);
  const [burstId, setBurstId] = useState(0);
  const [inScene2, setInScene2] = useState(false);
  const [isScene2Active, setIsScene2Active] = useState(false);
  const [preloadScene2Trigger, setPreloadScene2Trigger] = useState(false);
  const [rotundaVisible, setRotundaVisible] = useState(false);
  const [cardsInteractive, setCardsInteractive] = useState(false);
  const [outroInteractive, setOutroInteractive] = useState(false);
  const [isPastStage, setIsPastStage] = useState(false);
  const [showcaseCleanMode, setShowcaseCleanMode] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const navLinkRefs = useRef<Partial<Record<string, HTMLAnchorElement | null>>>(
    {}
  );
  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const baseTitleRef = useRef<string | null>(null);
  const reducedMotionRef = useRef(false);
  const activePanelRef = useRef<PanelId | null>(initialPanel);
  const progressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const targetPointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    activePanelRef.current = activePanel;
  }, [activePanel]);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nav = navigator as NavigatorWithConnection;

    const rafId = window.requestAnimationFrame(() => {
      const isConstrained = getConstrainedNetwork(nav);
      const isReduced = motionQuery.matches;

      reducedMotionRef.current = isReduced;
      setConstrainedNetwork(isConstrained);
      setReducedMotion(isReduced);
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

    function handlePopState() {
      const nextPanel = parsePanelFromLocation();
      setActivePanel(nextPanel);
      setHoverItem(null);
      setHoverTop(null);
    }

    motionQuery.addEventListener("change", handleMotionChange);
    nav.connection?.addEventListener?.("change", handleConnectionChange);
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.cancelAnimationFrame(rafId);
      motionQuery.removeEventListener("change", handleMotionChange);
      nav.connection?.removeEventListener?.("change", handleConnectionChange);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [initialPanel]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        activePanelRef.current !== null
      ) {
        return;
      }
      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          target.isContentEditable
        ) {
          return;
        }
      }
      if (event.key === "h" || event.key === "H") {
        setShowcaseCleanMode((prev) => !prev);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const hoverQuery = window.matchMedia("(hover: hover)");
    let rafId = 0;
    let lastInScene2 = false;
    let lastScene2Active = false;
    let lastPreloadScene2 = false;
    let lastRotundaVisible = false;
    let lastCardsInteractive = false;
    let lastOutroInteractive = false;
    let lastPastStage = false;

    function measureTarget() {
      const track = trackRef.current;
      const stage = viewportRef.current;
      if (!track || !stage) return;

      const isDesktop = window.innerWidth >= 1024;
      if (!isDesktop) {
        resetMobileVars(track);
        targetProgressRef.current = 0;
        progressRef.current = 0;
        const stageRect = stage.getBoundingClientRect();
        const mobilePast = stageRect.bottom <= 60;
        if (mobilePast !== lastPastStage) {
          lastPastStage = mobilePast;
          setIsPastStage(mobilePast);
        }
        if (lastInScene2) {
          lastInScene2 = false;
          setInScene2(false);
        }
        if (lastScene2Active) {
          lastScene2Active = false;
          setIsScene2Active(false);
        }
        if (lastRotundaVisible) {
          lastRotundaVisible = false;
          setRotundaVisible(false);
        }
        if (lastCardsInteractive) {
          lastCardsInteractive = false;
          setCardsInteractive(false);
        }
        if (lastOutroInteractive) {
          lastOutroInteractive = false;
          setOutroInteractive(false);
        }
        return;
      }

      if (activePanelRef.current !== null) {
        return;
      }

      const rect = track.getBoundingClientRect();
      const maxScroll = Math.max(track.offsetHeight - window.innerHeight, 1);
      const scrolled = Math.max(0, -rect.top);
      targetProgressRef.current = clamp01(scrolled / maxScroll);
      scheduleLoop();
    }

    function tick() {
      rafId = 0;
      const track = trackRef.current;
      if (!track || window.innerWidth < 1024 || activePanelRef.current !== null) {
        return;
      }

      const target = targetProgressRef.current;
      const prev = progressRef.current;
      const next =
        reducedMotionRef.current || Math.abs(target - prev) < 0.0004
          ? target
          : prev + (target - prev) * 0.085;
      progressRef.current = next;

      const ptTarget = targetPointerRef.current;
      const ptCurr = pointerRef.current;
      const nextPx =
        Math.abs(ptTarget.x - ptCurr.x) < 0.001
          ? ptTarget.x
          : ptCurr.x + (ptTarget.x - ptCurr.x) * 0.08;
      const nextPy =
        Math.abs(ptTarget.y - ptCurr.y) < 0.001
          ? ptTarget.y
          : ptCurr.y + (ptTarget.y - ptCurr.y) * 0.08;
      pointerRef.current = { x: nextPx, y: nextPy };

      const allowTilt = hoverQuery.matches && !reducedMotionRef.current;
      applyCinemaVars(
        track,
        next,
        pointerRef.current,
        allowTilt,
        reducedMotionRef.current
      );

      if (next >= 0.16 && next <= 0.52) {
        window.dispatchEvent(new Event("lab-cinema-wake"));
      }

      const nextScene2 = next >= 0.36;
      if (nextScene2 !== lastInScene2) {
        lastInScene2 = nextScene2;
        setInScene2(nextScene2);
      }

      const nextScene2Active = next >= 0.375;
      if (nextScene2Active !== lastScene2Active) {
        lastScene2Active = nextScene2Active;
        setIsScene2Active(nextScene2Active);
      }

      if (!lastPreloadScene2 && next >= 0.1) {
        lastPreloadScene2 = true;
        setPreloadScene2Trigger(true);
      }

      const nextRotunda = next >= 0.32;
      if (nextRotunda !== lastRotundaVisible) {
        lastRotundaVisible = nextRotunda;
        setRotundaVisible(nextRotunda);
      }

      const nextCardsInteractive = reducedMotionRef.current
        ? next >= 0.44 && next < 0.8
        : next >= 0.48 && next <= 0.78;
      if (nextCardsInteractive !== lastCardsInteractive) {
        lastCardsInteractive = nextCardsInteractive;
        setCardsInteractive(nextCardsInteractive);
      }

      const nextOutroInteractive = next >= 0.8;
      if (nextOutroInteractive !== lastOutroInteractive) {
        lastOutroInteractive = nextOutroInteractive;
        setOutroInteractive(nextOutroInteractive);
      }

      const nextPast = next >= 0.99;
      if (nextPast !== lastPastStage) {
        lastPastStage = nextPast;
        setIsPastStage(nextPast);
      }

      const progressSettled = Math.abs(target - next) < 0.0004;
      const pointerSettled =
        Math.abs(ptTarget.x - nextPx) < 0.001 &&
        Math.abs(ptTarget.y - nextPy) < 0.001;

      if (!progressSettled || !pointerSettled) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function scheduleLoop() {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function handlePointerMove(event: PointerEvent) {
      if (
        window.innerWidth < 1024 ||
        reducedMotionRef.current ||
        activePanelRef.current !== null ||
        !hoverQuery.matches
      ) {
        return;
      }
      targetPointerRef.current = {
        x: (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2,
        y: (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2,
      };
      scheduleLoop();
    }

    measureTarget();
    scheduleLoop();
    window.addEventListener("scroll", measureTarget, { passive: true });
    window.addEventListener("resize", measureTarget, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", measureTarget);
      window.removeEventListener("resize", measureTarget);
      window.removeEventListener("pointermove", handlePointerMove);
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

    const url = new URL(window.location.href);
    url.searchParams.delete("panel");
    window.history.pushState({ panel: null }, "", `${url.pathname}${url.search}`);

    window.requestAnimationFrame(() => {
      navLinkRefs.current[closingId]?.focus();
    });
  }, [activePanel]);

  const handleSelectHome = useCallback(() => {
    if (activePanel !== null) {
      handleClosePanel();
    }
    window.scrollTo({
      top: 0,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [activePanel, handleClosePanel, reducedMotion]);

  const handleOpenPanelById = useCallback(
    (panelId: PanelId) => {
      const navItem = NAV_SCENES.find((entry) => entry.panel === panelId);
      if (navItem) {
        handleSelect(navItem);
      }
    },
    [handleSelect]
  );

  const handleHoverPreview = useCallback(
    (item: NavSceneItem | null, anchorTop: number | null) => {
      setHoverItem(item);
      setHoverTop(anchorTop);
    },
    []
  );

  const isConstrainedOrReduced = reducedMotion || constrainedNetwork;

  const handleToggleVideo = useCallback(() => {
    setVideoOverride((prev) => !(prev !== null ? prev : !isConstrainedOrReduced));
  }, [isConstrainedOrReduced]);

  const activeItem = activePanel ? getNavSceneByPanel(activePanel) : null;

  const effectiveVideoEnabled =
    mounted &&
    (videoOverride !== null ? videoOverride : !isConstrainedOrReduced);
  const useStaticVideoFallback = !mounted || !effectiveVideoEnabled;

  return (
    <div className="relative w-full">
      {adminBar && !showcaseCleanMode ? (
        <div className="relative z-40 px-3 pt-16 sm:px-6 lg:px-28">
          {adminBar}
        </div>
      ) : null}

      {showcaseCleanMode ? (
        <button
          type="button"
          onClick={() => setShowcaseCleanMode(false)}
          className="lab-bronze-pill fixed bottom-4 right-4 z-50 min-h-11 px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider opacity-25 transition-opacity duration-200 hover:opacity-100 focus:opacity-100"
        >
          EXIT SHOWCASE (H)
        </button>
      ) : null}

      <div
        ref={trackRef}
        style={INITIAL_LAB_STYLE}
        className="relative w-full lg:min-h-[325vh]"
      >
        <div
          ref={viewportRef}
          className="relative flex min-h-[100svh] w-full flex-col justify-between pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(4.5rem,env(safe-area-inset-top))] lg:sticky lg:top-0 lg:h-[100svh] lg:overflow-hidden"
        >
          <LabCinemaStage
            scene1VideoUrl={siteContent.labStage.scene1VideoUrl}
            scene1PosterUrl={siteContent.labStage.scene1PosterUrl}
            scene1Alt={siteContent.labStage.scene1Alt}
            scene2VideoUrl={scene2VideoUrl ?? siteContent.labStage.scene2VideoUrl}
            scene2PosterUrl={siteContent.labStage.scene2PosterUrl}
            scene2Alt={siteContent.labStage.scene2Alt}
            heroPosterUrl={siteContent.labStage.heroPosterUrl}
            fallbackPosterUrl={siteContent.stage.fallbackImage}
            videoEnabled={effectiveVideoEnabled}
            useStaticFallback={useStaticVideoFallback}
            inScene2={inScene2}
            isScene2Active={isScene2Active}
            preloadScene2Trigger={preloadScene2Trigger}
            rotundaVisible={rotundaVisible}
            isPastStage={isPastStage}
            isLight={isLightTheme}
            progressRef={progressRef}
            pointerRef={pointerRef}
          />

          <LabCloudWipe progressRef={progressRef} isLight={isLightTheme} />
          <SpeedLinesBurst burstId={burstId} />

          <LabCinemaHud
            activePanel={activePanel}
            isLightTheme={isLightTheme}
            showcaseCleanMode={showcaseCleanMode}
            onToggleTheme={handleToggleTheme}
            onToggleShowcase={() => setShowcaseCleanMode((prev) => !prev)}
            onSelectHome={handleSelectHome}
            onOpenPanel={handleOpenPanelById}
            onHoverPreview={handleHoverPreview}
            navLinkRefs={navLinkRefs}
            mobileTriggerRef={mobileTriggerRef}
          />

          <div
            className={
              activePanel !== null
                ? "pointer-events-none flex w-full flex-1 flex-col opacity-0 transition-opacity duration-200"
                : "flex w-full flex-1 flex-col opacity-100 transition-opacity duration-200"
            }
          >
            <LabHeroEmblem
              eventName={siteContent.eventName}
              editionNumber="8.0"
              eyebrow={siteContent.labStage.heroEyebrow}
              editionMeta={siteContent.labStage.heroEditionMeta}
              disciplineLine={siteContent.labStage.heroDisciplineLine}
              mottoLine={siteContent.labStage.heroMottoLine}
              dateRangeDisplay={siteContent.dateRangeDisplay}
              startDateIso={siteContent.startDateIso}
              isLight={isLightTheme}
              countdownCopy={{
                heading: siteContent.waiting.countdownHeading,
                liveMessage: siteContent.waiting.liveMessage,
                tbaNote: siteContent.waiting.tbaCountdownNote,
                labels: {
                  days: siteContent.waiting.days,
                  hours: siteContent.waiting.hours,
                  minutes: siteContent.waiting.minutes,
                  seconds: siteContent.waiting.seconds,
                },
              }}
              ctaLabel={siteContent.labStage.ctaLabel}
              onExplore={() => handleOpenPanelById("events")}
              interactive={!inScene2 && activePanel === null}
            />
          </div>

          <div
            style={{
              opacity: activePanel !== null ? "0" : "var(--lab-a1-op, 1)",
            }}
            className="pointer-events-none relative z-20 flex w-full flex-col items-center gap-2 px-4 pb-2 transition-opacity duration-200"
          >
            <p className="hud-wrap-anywhere inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-[#e2b870] sm:text-[12px]">
              <span>SCROLL</span>
              <span aria-hidden="true">↓</span>
            </p>
          </div>

          <div
            style={{
              opacity: activePanel === null ? "var(--lab-outro-op, 0)" : "0",
              transform: "translate3d(0, var(--lab-outro-y, 24px), 0)",
            }}
            className="pointer-events-none fixed inset-x-0 bottom-7 z-20 hidden justify-center px-28 transition-opacity duration-200 will-change-transform lg:flex"
          >
            <div
              className={
                outroInteractive && activePanel === null
                  ? "lab-outro-strip pointer-events-auto flex flex-col items-center gap-3 px-6 py-3.5 text-center"
                  : "lab-outro-strip pointer-events-none flex flex-col items-center gap-3 px-6 py-3.5 text-center"
              }
            >
              <p className="lab-serif-font lab-hero-meta-text text-[11px] font-semibold uppercase tracking-[0.26em]">
                METALLUM 8.0 · IIEST SHIBPUR
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleOpenPanelById("events")}
                  className="lab-gold-cta inline-flex min-h-11 items-center justify-center px-5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] transition-opacity hover:opacity-90"
                >
                  EXPLORE EVENTS
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenPanelById("accommodation")}
                  className="lab-bronze-pill inline-flex min-h-11 items-center justify-center px-5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
                >
                  ACCOMMODATION
                </button>
              </div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#e2b870]">
                <span>CONTINUE TO CONTACT</span>
                <span aria-hidden="true">↓</span>
              </p>
            </div>
          </div>

          <div
            className={
              activePanel !== null
                ? "pointer-events-none relative z-30 flex justify-center px-4 pb-2 opacity-0 transition-opacity duration-200 lg:fixed lg:bottom-4 lg:left-4 lg:z-30 lg:p-0"
                : "relative z-30 flex justify-center px-4 pb-2 opacity-100 transition-opacity duration-200 lg:fixed lg:bottom-4 lg:left-4 lg:z-30 lg:p-0"
            }
          >
            <div className="inline-flex flex-wrap items-center justify-center gap-2.5 whitespace-nowrap rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)]/90 px-3 py-1 font-mono text-[11px]">
              <button
                type="button"
                aria-pressed={effectiveVideoEnabled}
                aria-label={siteContent.labStage.controls.videoAriaLabel}
                onClick={handleToggleVideo}
                className={
                  effectiveVideoEnabled
                    ? "inline-flex min-h-10 items-center whitespace-nowrap font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-accent)] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
                    : "inline-flex min-h-10 items-center whitespace-nowrap font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)] transition-colors duration-150 hover:text-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
                }
              >
                {effectiveVideoEnabled
                  ? siteContent.labStage.controls.videoOnLabel
                  : siteContent.labStage.controls.videoOffLabel}
              </button>

              {constrainedNetwork && !effectiveVideoEnabled ? (
                <span className="whitespace-nowrap font-mono text-[10px] uppercase tracking-wider text-[var(--color-muted)]">
                  {siteContent.labStage.controls.slowNetworkPosterLabel}
                </span>
              ) : null}
            </div>
          </div>

          <PreviewCard
            item={activePanel === null ? hoverItem : null}
            summary={activePanel === null && hoverItem ? summaries[hoverItem.id] : ""}
            topOffset={hoverTop}
          />

          <LabPanelDrawer
            activePanel={activePanel}
            item={activeItem}
            summary={activeItem ? summaries[activeItem.id] : ""}
            events={events}
            siteSections={siteSections}
            onClose={handleClosePanel}
          />
        </div>

        <LabPortalCards
          events={events}
          activePanel={activePanel}
          interactive={cardsInteractive}
          onOpenPanel={handleOpenPanelById}
        />
      </div>
    </div>
  );
}
