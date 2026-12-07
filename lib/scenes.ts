export type SceneId =
  | "home"
  | "about"
  | "events"
  | "sponsors"
  | "team"
  | "stay";

export interface SceneDefinition {
  index: number;
  id: SceneId;
  label: string;
  anchor: `#${SceneId}`;
}

export const SCENES: readonly SceneDefinition[] = [
  { index: 0, id: "home", label: "01 HOME", anchor: "#home" },
  { index: 1, id: "about", label: "02 ABOUT", anchor: "#about" },
  { index: 2, id: "events", label: "03 EVENTS", anchor: "#events" },
  { index: 3, id: "sponsors", label: "04 SPONSORS", anchor: "#sponsors" },
  { index: 4, id: "team", label: "05 TEAM", anchor: "#team" },
  { index: 5, id: "stay", label: "06 STAY", anchor: "#stay" },
] as const;

export function getSceneById(id: string | null | undefined): SceneDefinition | undefined {
  return SCENES.find((scene) => scene.id === id);
}
