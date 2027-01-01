export type ShapeId =
  | "wordmark"
  | "lattice"
  | "gear"
  | "ingot"
  | "ring"
  | "cloud";

export type PanelId = "about" | "events" | "sponsors" | "team" | "accommodation";

export type SceneId = "home" | PanelId;

export interface NavSceneItem {
  number: string;
  id: SceneId;
  label: string;
  tag: string;
  panel: PanelId | null;
  shape: ShapeId;
  href: string;
}

export const NAV_SCENES: readonly NavSceneItem[] = [
  {
    number: "01",
    id: "home",
    label: "HOME",
    tag: "HUB",
    panel: null,
    shape: "wordmark",
    href: "?panel=",
  },
  {
    number: "02",
    id: "about",
    label: "ABOUT",
    tag: "INTEL",
    panel: "about",
    shape: "lattice",
    href: "?panel=about",
  },
  {
    number: "03",
    id: "events",
    label: "EVENTS",
    tag: "QUESTS",
    panel: "events",
    shape: "gear",
    href: "?panel=events",
  },
  {
    number: "04",
    id: "sponsors",
    label: "SPONSORS",
    tag: "ALLIES",
    panel: "sponsors",
    shape: "ingot",
    href: "?panel=sponsors",
  },
  {
    number: "05",
    id: "team",
    label: "TEAM",
    tag: "CREW",
    panel: "team",
    shape: "ring",
    href: "?panel=team",
  },
  {
    number: "06",
    id: "accommodation",
    label: "ACCOMMODATION",
    tag: "BASE CAMP",
    panel: "accommodation",
    shape: "cloud",
    href: "?panel=accommodation",
  },
] as const;

export function isPanelId(value: string | null | undefined): value is PanelId {
  return (
    value === "about" ||
    value === "events" ||
    value === "sponsors" ||
    value === "team" ||
    value === "accommodation"
  );
}

export function parsePanelParam(
  value: string | string[] | null | undefined
): PanelId | null {
  if (typeof value !== "string") return null;
  return isPanelId(value) ? value : null;
}

export function getNavSceneByPanel(
  panel: PanelId | null
): NavSceneItem {
  if (!panel) return NAV_SCENES[0];
  return NAV_SCENES.find((item) => item.panel === panel) ?? NAV_SCENES[0];
}
