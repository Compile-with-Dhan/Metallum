"use client";

import { useSyncExternalStore } from "react";
import type { ShapeId } from "@/lib/scenes";

export const SHAPE_ORDER: readonly ShapeId[] = [
  "wordmark",
  "lattice",
  "gear",
  "ingot",
  "ring",
  "cloud",
] as const;

export const SHAPE_INDEX: Record<ShapeId, number> = {
  wordmark: 0,
  lattice: 1,
  gear: 2,
  ingot: 3,
  ring: 4,
  cloud: 5,
};

export interface ParticleStoreState {
  activeShape: ShapeId;
  hoverShape: ShapeId | null;
}

let state: ParticleStoreState = {
  activeShape: "wordmark",
  hoverShape: null,
};

const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): ParticleStoreState {
  return state;
}

const SERVER_SNAPSHOT: ParticleStoreState = {
  activeShape: "wordmark",
  hoverShape: null,
};

function getServerSnapshot(): ParticleStoreState {
  return SERVER_SNAPSHOT;
}

export function setActiveShape(activeShape: ShapeId) {
  if (state.activeShape === activeShape) return;
  state = { ...state, activeShape };
  emitChange();
}

export function setHoverShape(hoverShape: ShapeId | null) {
  if (state.hoverShape === hoverShape) return;
  state = { ...state, hoverShape };
  emitChange();
}

export function getTargetShape(current: ParticleStoreState = state): ShapeId {
  return current.hoverShape ?? current.activeShape;
}

export function useParticleStore(): ParticleStoreState & {
  targetShape: ShapeId;
} {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  return {
    ...snapshot,
    targetShape: getTargetShape(snapshot),
  };
}
