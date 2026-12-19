import type {
  PlaybackMode,
  PlaybackSample,
  ResolvedBranch,
  RunModel,
} from "./rewind-branches.model.js";
import type { RewindBranch } from "./rewind-branches.types.js";

function sumTasksUpTo(branch: RewindBranch, time: number) {
  let sum = 0;
  for (const task of branch.tasks) {
    const tokens = task.tokens ?? 0;
    if (tokens <= 0 || time <= task.start) continue;
    const span = Math.max(0.001, task.end - task.start);
    sum += tokens * Math.min(1, (time - task.start) / span);
  }
  return sum;
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}

function doneSample(model: RunModel): PlaybackSample {
  const lastIdx = Math.max(0, model.lanes.length - 1);
  return {
    mode: "done",
    time: model.lanes[lastIdx]?.endAt ?? 0,
    activeIndex: lastIdx,
    targetBranchIndex: lastIdx,
    targetCpLabel: null,
    targetCpId: null,
    droppedTokens: 0,
  };
}

export function samplePlayback(model: RunModel, clockSec: number): PlaybackSample {
  if (!model.phases.length || clockSec >= model.playbackDuration) return doneSample(model);
  const phase =
    model.phases.find((p) => clockSec >= p.clockStart && clockSec < p.clockEnd) ??
    model.phases[model.phases.length - 1]!;
  const span = Math.max(0.001, phase.clockEnd - phase.clockStart);
  const raw = Math.max(0, Math.min(1, (clockSec - phase.clockStart) / span));
  const eased = phase.kind === "rewind" ? easeInOut(raw) : raw;
  return {
    mode: phase.kind === "run" ? "running" : phase.kind,
    time: phase.fromTime + (phase.toTime - phase.fromTime) * eased,
    activeIndex: phase.branchIndex,
    targetBranchIndex: phase.targetBranchIndex ?? phase.branchIndex,
    targetCpLabel: phase.targetCpLabel ?? null,
    targetCpId: phase.targetCpId ?? null,
    droppedTokens: phase.droppedTokens ?? 0,
  };
}

export function stepRewindClock(model: RunModel, currentClock: number, dir: -1 | 1): number {
  const stops = [
    0,
    ...model.phases.filter((p) => p.kind === "rewind").map((p) => (p.clockStart + p.clockEnd) / 2),
    model.playbackDuration,
  ];
  if (dir > 0) return stops.find((t) => t > currentClock + 0.15) ?? model.playbackDuration;
  for (let i = stops.length - 1; i >= 0; i--) {
    if (stops[i]! < currentClock - 0.15) return stops[i]!;
  }
  return 0;
}

export function computeLiveContext(lane: ResolvedBranch, snap: PlaybackSample) {
  const started = snap.mode === "done" || lane.index <= snap.activeIndex;
  if (!started) return { started: false, restored: 0, own: 0, dropped: 0, total: 0 };
  if (snap.mode === "done" || lane.index < snap.activeIndex) {
    return {
      started: true,
      restored: lane.restoredTokens,
      own: lane.ownTokens,
      dropped: lane.droppedTokens,
      total: lane.totalTokens,
    };
  }
  if (snap.mode === "rewind") {
    const keptSoFar = sumTasksUpTo(lane.branch, snap.time);
    const fullOwn = lane.totalTokens - lane.restoredTokens;
    return {
      started: true,
      restored: lane.restoredTokens,
      own: Math.max(0, keptSoFar),
      dropped: Math.max(0, fullOwn - keptSoFar),
      total: lane.totalTokens,
    };
  }
  const liveOwn = sumTasksUpTo(lane.branch, snap.time);
  return {
    started: true,
    restored: lane.restoredTokens,
    own: liveOwn,
    dropped: 0,
    total: Math.round(lane.restoredTokens + liveOwn),
  };
}

export function formatClock(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function formatTokens(tokens: number): string {
  const rounded = Math.round(tokens);
  if (rounded <= 0) return "–";
  if (rounded >= 1000) return `${Math.round(rounded / 1000)}k`;
  return String(rounded);
}

export function buildTicks(totalSec: number): number[] {
  const step = totalSec <= 20 ? 5 : totalSec <= 60 ? 10 : 15;
  const ticks: number[] = [];
  for (let t = 0; t <= totalSec; t += step) ticks.push(t);
  return ticks;
}

export function getAnnouncement(mode: PlaybackMode, cpLabel: string | null, rewindCount: number) {
  if (mode === "rewind") return `正在回退至 ${cpLabel ?? "检查点"}`;
  if (mode === "done") return `运行已结束，共回退 ${rewindCount} 次`;
  return "";
}
