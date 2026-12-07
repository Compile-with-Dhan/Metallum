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
  panel: PanelId | null;
  shape: ShapeId;
  href: string;
}

export const NAV_SCENES: readonly NavSceneItem[] = [
  {
    number: "01",
    id: "home",
    label: "HOME",
    panel: null,
    shape: "wordmark",
    href: "?panel=",
  },
  {
    number: "02",
    id: "about",
    label: "ABOUT",
    panel: "about",
    shape: "lattice",
    href: "?panel=about",
  },
  {
    number: "03",
    id: "events",
    label: "EVENTS",
    panel: "events",
    shape: "gear",
    href: "?panel=events",
  },
  {
    number: "04",
    id: "sponsors",
    label: "SPONSORS",
    panel: "sponsors",
    shape: "ingot",
    href: "?panel=sponsors",
  },
  {
    number: "05",
    id: "team",
    label: "TEAM",
    panel: "team",
    shape: "ring",
    href: "?panel=team",
  },
  {
    number: "06",
    id: "accommodation",
    label: "ACCOMMODATION",
    panel: "accommodation",
    shape: "cloud",
    href: "?panel=accommodation",
  },
] as const;
