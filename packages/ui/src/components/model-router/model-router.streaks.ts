"use client";

const SVG_NS = "http://www.w3.org/2000/svg";
const STREAK_LAYERS = 12;
const STREAK_STEP_PX = 3;
const STREAK_HALF_PX = (STREAK_LAYERS * STREAK_STEP_PX) / 2;
const MAX_ACTIVE_STREAKS = 14;

export interface FlowTrackDescriptor {
  id: string;
  d: string;
  color: string;
  share: number;
  length: number;
}

interface ActiveStreak {
  modelId: string;
  group: SVGGElement;
  paths: SVGPathElement[];
  pos: number;
  speed: number;
  length: number;
}

interface EngineState {
  layer: SVGGElement;
  tracks: readonly FlowTrackDescriptor[];
  hoveredId: string | null;
  streaks: ActiveStreak[];
  rafId: number;
  lastTime: number;
  spawnCooldown: number;
}

export interface StreakEngineHandle {
  updateTracks: (tracks: readonly FlowTrackDescriptor[]) => void;
  setHovered: (hoveredId: string | null) => void;
  destroy: () => void;
}

function isReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function pickWeightedTrack(tracks: readonly FlowTrackDescriptor[]): FlowTrackDescriptor | null {
  let total = 0;
  for (const track of tracks) {
    if (track.share > 0) total += track.share;
  }
  if (total <= 0) return null;
  let cursor = Math.random() * total;
  for (const track of tracks) {
    if (track.share <= 0) continue;
    cursor -= track.share;
    if (cursor <= 0) return track;
  }
  return tracks.find((item) => item.share > 0) ?? null;
}

function createStreakElement(
  layer: SVGGElement,
  track: FlowTrackDescriptor,
  initialPos: number,
): ActiveStreak {
  const group = document.createElementNS(SVG_NS, "g");
  group.setAttribute("data-slot", "model-router-streak");
  group.style.stroke = track.color;
  group.style.color = track.color;
  group.style.opacity = "0";

  const gap = (track.length + 48).toFixed(2);
  const paths: SVGPathElement[] = [];

  for (let i = 1; i <= STREAK_LAYERS; i += 1) {
    const dashLen = i * STREAK_STEP_PX;
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", track.d);
    path.style.strokeDasharray = `${dashLen}, ${gap}`;
    path.style.strokeDashoffset = `${(-(initialPos - dashLen / 2)).toFixed(2)}`;
    group.appendChild(path);
    paths.push(path);
  }

  layer.appendChild(group);
  return {
    modelId: track.id,
    group,
    paths,
    pos: initialPos,
    speed: 138 + Math.random() * 28,
    length: track.length,
  };
}

function paintStreakFrame(streak: ActiveStreak, hoveredId: string | null) {
  const fadeIn = Math.min(1, Math.max(0, (streak.pos + STREAK_HALF_PX) / 30));
  const fadeOut = Math.min(1, Math.max(0, (streak.length + STREAK_HALF_PX - streak.pos) / 30));
  const hoverScale = hoveredId && hoveredId !== streak.modelId ? 0.2 : 1;
  streak.group.style.opacity = (fadeIn * fadeOut * hoverScale).toFixed(3);

  for (let i = 0; i < streak.paths.length; i += 1) {
    const dashLen = (i + 1) * STREAK_STEP_PX;
    const offset = -(streak.pos - dashLen / 2);
    streak.paths[i]!.style.strokeDashoffset = offset.toFixed(2);
  }
}

function clearEngineStreaks(state: EngineState) {
  for (const streak of state.streaks) streak.group.remove();
  state.streaks.length = 0;
}

function seedInitialStreaks(state: EngineState) {
  for (const ratio of [0.14, 0.34, 0.56, 0.78]) {
    const picked = pickWeightedTrack(state.tracks);
    if (!picked) break;
    const item = createStreakElement(state.layer, picked, picked.length * ratio);
    paintStreakFrame(item, state.hoveredId);
    state.streaks.push(item);
  }
}

function syncStreaksGeometry(state: EngineState) {
  const trackMap = new Map(state.tracks.map((item) => [item.id, item]));
  for (let i = state.streaks.length - 1; i >= 0; i -= 1) {
    const streak = state.streaks[i]!;
    const track = trackMap.get(streak.modelId);
    if (!track) {
      streak.group.remove();
      state.streaks.splice(i, 1);
      continue;
    }
    streak.length = track.length;
    streak.group.style.stroke = track.color;
    streak.group.style.color = track.color;
    const gap = (track.length + 48).toFixed(2);
    for (let k = 0; k < streak.paths.length; k += 1) {
      const path = streak.paths[k]!;
      path.setAttribute("d", track.d);
      path.style.strokeDasharray = `${(k + 1) * STREAK_STEP_PX}, ${gap}`;
    }
    paintStreakFrame(streak, state.hoveredId);
  }
}

function advanceStreaksFrame(state: EngineState, now: number) {
  const dt =
    state.lastTime === 0 ? 0.016 : Math.min(0.05, Math.max(0, (now - state.lastTime) / 1000));
  state.lastTime = now;
  state.spawnCooldown -= dt;

  if (state.spawnCooldown <= 0 && state.streaks.length < MAX_ACTIVE_STREAKS) {
    const picked = pickWeightedTrack(state.tracks);
    if (picked) {
      state.streaks.push(createStreakElement(state.layer, picked, -STREAK_HALF_PX));
    }
    state.spawnCooldown = 0.18 + Math.random() * 0.12;
  }

  for (let i = state.streaks.length - 1; i >= 0; i -= 1) {
    const item = state.streaks[i]!;
    item.pos += item.speed * dt;
    if (item.pos > item.length + STREAK_HALF_PX + 4) {
      item.group.remove();
      state.streaks.splice(i, 1);
      continue;
    }
    paintStreakFrame(item, state.hoveredId);
  }
}

export function createStreakEngine(
  layer: SVGGElement,
  initialTracks: readonly FlowTrackDescriptor[],
): StreakEngineHandle {
  const state: EngineState = {
    layer,
    tracks: initialTracks,
    hoveredId: null,
    streaks: [],
    rafId: 0,
    lastTime: 0,
    spawnCooldown: 0.08,
  };

  const loop = (now: number) => {
    if (isReducedMotion()) {
      clearEngineStreaks(state);
      state.rafId = 0;
      return;
    }
    advanceStreaksFrame(state, now);
    state.rafId = window.requestAnimationFrame(loop);
  };

  const canAnimate =
    typeof window !== "undefined" &&
    typeof window.requestAnimationFrame === "function" &&
    !isReducedMotion();
  if (canAnimate) {
    seedInitialStreaks(state);
    state.rafId = window.requestAnimationFrame(loop);
  }

  return {
    updateTracks(nextTracks) {
      state.tracks = nextTracks;
      syncStreaksGeometry(state);
    },
    setHovered(nextHovered) {
      state.hoveredId = nextHovered;
      for (const streak of state.streaks) paintStreakFrame(streak, state.hoveredId);
    },
    destroy() {
      if (state.rafId !== 0 && typeof window !== "undefined") {
        window.cancelAnimationFrame(state.rafId);
      }
      clearEngineStreaks(state);
    },
  };
}
