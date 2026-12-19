import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { InspectorTarget } from "./rewind-branches.inspector.js";
import {
  buildRunModel,
  getLineageIds,
  samplePlayback,
  stepRewindClock,
  type RunModel,
} from "./rewind-branches.model.js";
import type { RewindBranchesProps } from "./rewind-branches.types.js";

const DEFAULT_SPEEDS = [1, 2, 4] as const;

function subscribeMotion(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", listener);
  return () => mq.removeEventListener("change", listener);
}

function getMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function useReducedMotionPref() {
  return useSyncExternalStore(subscribeMotion, getMotionSnapshot, () => false);
}

function usePlaybackState(
  model: RunModel,
  initialSpeed: number,
  autoPlay: boolean,
  reduced: boolean,
) {
  const duration = model.playbackDuration;
  const [manualPlay, setManualPlay] = useState<boolean | null>(null);
  const [clock, setClock] = useState(() => (autoPlay ? 0 : duration));
  const [speed, setSpeed] = useState(initialSpeed);
  const playing = manualPlay ?? (autoPlay && !reduced);

  useEffect(() => {
    if (!playing || duration <= 0) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = ((now - last) / 1000) * speed;
      last = now;
      setClock((prev) => {
        if (prev + dt >= duration) {
          setManualPlay(false);
          return duration;
        }
        return prev + dt;
      });
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [playing, duration, speed]);

  const togglePlay = useCallback(() => {
    if (playing) return setManualPlay(false);
    setClock((prev) => (prev >= duration || (reduced && manualPlay === null) ? 0 : prev));
    setManualPlay(true);
  }, [playing, duration, reduced, manualPlay]);

  const scrub = useCallback(
    (next: number) => {
      setManualPlay(false);
      setClock(Math.max(0, Math.min(duration, next)));
    },
    [duration],
  );

  const effectiveClock = reduced && manualPlay === null ? duration : clock;
  return { playing, clock: effectiveClock, speed, setSpeed, togglePlay, scrub };
}

function buildLaneView(model: RunModel, onlyWinning: boolean) {
  const visibleLanes = onlyWinning
    ? model.lanes.filter((l) => model.winningIds.has(l.branch.id))
    : model.lanes;
  const rowMap = new Map(visibleLanes.map((l, idx) => [l.branch.id, idx]));
  return { visibleLanes, rowMap };
}

function useInteractionState() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [lockedId, setLockedId] = useState<string | null>(null);
  const [inspector, setInspector] = useState<InspectorTarget>(null);
  const [onlyWinning, setOnlyWinning] = useState(false);
  const toggleLock = useCallback((id: string) => setLockedId((p) => (p === id ? null : id)), []);
  const toggleWinning = useCallback(() => setOnlyWinning((p) => !p), []);
  const clearLocks = useCallback(() => {
    setLockedId(null);
    setInspector(null);
  }, []);
  return {
    hoveredId,
    lockedId,
    inspector,
    onlyWinning,
    setHoveredId,
    setInspector,
    toggleLock,
    toggleWinning,
    clearLocks,
  };
}

export function useRewindState(raw: RewindBranchesProps) {
  const reduced = useReducedMotionPref();
  const ui = useInteractionState();
  const model = useMemo(() => buildRunModel(raw.branches), [raw.branches]);
  const speeds = raw.speeds?.length ? raw.speeds : DEFAULT_SPEEDS;
  const pb = usePlaybackState(
    model,
    raw.speed ?? speeds[speeds.length - 1]!,
    raw.autoPlay ?? true,
    reduced,
  );
  const snap = samplePlayback(model, pb.clock);
  const lineage = useMemo(
    () => getLineageIds(model.lanes, ui.lockedId ?? ui.hoveredId),
    [model.lanes, ui.lockedId, ui.hoveredId],
  );
  const { visibleLanes, rowMap } = useMemo(
    () => buildLaneView(model, ui.onlyWinning),
    [model, ui.onlyWinning],
  );
  const cycleSpeed = useCallback(
    () => pb.setSpeed(speeds[(speeds.indexOf(pb.speed) + 1) % speeds.length]!),
    [speeds, pb],
  );
  const step = useCallback(
    (dir: -1 | 1) => pb.scrub(stepRewindClock(model, pb.clock, dir)),
    [model, pb],
  );
  return {
    ...ui,
    reduced,
    pb,
    model,
    snap,
    lineage,
    visibleLanes,
    rowMap,
    activeName: model.lanes[Math.max(0, snap.activeIndex)]?.branch.name ?? "",
    cycleSpeed,
    step,
  };
}
