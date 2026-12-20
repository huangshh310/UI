import type { RewindBranch, RewindCheckpoint, RewindTone } from "./rewind-branches.types.js";
import { DEFAULT_TONES } from "./rewind-branches.variants.js";

export type PlaybackMode = "running" | "pause" | "rewind" | "done";

export interface SiblingDelta {
  deltaSec: number;
  deltaTokens: number;
}

export interface ResolvedBranch {
  branch: RewindBranch;
  index: number;
  tone: RewindTone;
  startAt: number;
  endAt: number;
  parentIndex: number | null;
  parentCp: RewindCheckpoint | null;
  cutoffAt: number | null;
  restoredTokens: number;
  ownTokens: number;
  droppedTokens: number;
  totalTokens: number;
  usedCpIds: ReadonlySet<string>;
  siblingDelta: SiblingDelta | null;
}

export interface TimelinePhase {
  branchIndex: number;
  targetBranchIndex?: number;
  kind: "run" | "pause" | "rewind";
  fromTime: number;
  toTime: number;
  clockStart: number;
  clockEnd: number;
  targetCpLabel?: string;
  targetCpId?: string;
  droppedTokens?: number;
}

export interface RunModel {
  lanes: ResolvedBranch[];
  totalSec: number;
  axisSec: number;
  rewindCount: number;
  phases: TimelinePhase[];
  playbackDuration: number;
  finalOk: boolean;
  winningIds: ReadonlySet<string>;
  totalDroppedTokens: number;
  totalCostUsd: number | null;
}

export interface PlaybackSample {
  mode: PlaybackMode;
  time: number;
  activeIndex: number;
  targetBranchIndex: number;
  targetCpLabel: string | null;
  targetCpId: string | null;
  droppedTokens: number;
}

function sumTaskTokens(branch: RewindBranch, from?: number, to?: number) {
  let sum = 0;
  for (const task of branch.tasks) {
    const tokens = task.tokens ?? 0;
    if (from !== undefined && task.end <= from) continue;
    if (to !== undefined && task.start >= to) continue;
    sum += tokens;
  }
  return sum;
}

function findCheckpoint(parent: ResolvedBranch | null, cpId?: string): RewindCheckpoint | null {
  if (!parent || !cpId) return null;
  return (parent.branch.checkpoints ?? []).find((cp) => cp.id === cpId) ?? null;
}

function buildPhases(lanes: readonly ResolvedBranch[]): TimelinePhase[] {
  const phases: TimelinePhase[] = [];
  let clock = 0;
  lanes.forEach((lane, index) => {
    const runDur = Math.max(0.5, lane.endAt - lane.startAt);
    phases.push({
      branchIndex: index,
      kind: "run",
      fromTime: lane.startAt,
      toTime: lane.endAt,
      clockStart: clock,
      clockEnd: clock + runDur,
    });
    clock += runDur;
    const next = lanes[index + 1];
    if (!next?.parentCp) return;
    phases.push({
      branchIndex: index,
      kind: "pause",
      fromTime: lane.endAt,
      toTime: lane.endAt,
      clockStart: clock,
      clockEnd: clock + 2.4,
    });
    clock += 2.4;
    phases.push({
      branchIndex: index,
      targetBranchIndex: next.parentIndex ?? index,
      kind: "rewind",
      fromTime: lane.endAt,
      toTime: next.parentCp.at,
      clockStart: clock,
      clockEnd: clock + 5.6,
      targetCpLabel: next.parentCp.label,
      targetCpId: next.parentCp.id,
      droppedTokens: lane.droppedTokens,
    });
    clock += 5.6;
  });
  return phases;
}

function assignCutoffs(lanes: ResolvedBranch[], usedMap: Map<string, Set<string>>) {
  const siblingFirst = new Map<string, ResolvedBranch>();
  for (const lane of lanes) {
    if (lane.parentIndex === null || !lane.parentCp) continue;
    const parent = lanes[lane.parentIndex]!;
    const set = usedMap.get(parent.branch.id) ?? new Set<string>();
    set.add(lane.parentCp.id);
    usedMap.set(parent.branch.id, set);
    parent.cutoffAt =
      parent.cutoffAt === null ? lane.parentCp.at : Math.min(parent.cutoffAt, lane.parentCp.at);
    const key = `${parent.branch.id}:${lane.parentCp.id}`;
    const first = siblingFirst.get(key);
    if (first) {
      lane.siblingDelta = {
        deltaSec: Math.round(lane.endAt - lane.startAt - (first.endAt - first.startAt)),
        deltaTokens: lane.totalTokens - first.totalTokens,
      };
    } else {
      siblingFirst.set(key, lane);
    }
  }
  for (const lane of lanes) {
    lane.usedCpIds = usedMap.get(lane.branch.id) ?? new Set<string>();
    const keptOwn =
      lane.cutoffAt === null
        ? sumTaskTokens(lane.branch)
        : sumTaskTokens(lane.branch, undefined, lane.cutoffAt);
    lane.ownTokens = Math.max(0, keptOwn);
    lane.droppedTokens = Math.max(0, lane.totalTokens - lane.restoredTokens - lane.ownTokens);
  }
}

function resolveRestored(
  branch: RewindBranch,
  parent: ResolvedBranch | null,
  cp: RewindCheckpoint | null,
) {
  if (branch.base !== undefined) return branch.base;
  if (!cp || !parent) return 0;
  return parent.restoredTokens + sumTaskTokens(parent.branch, undefined, cp.at);
}

function resolveLane(
  branch: RewindBranch,
  index: number,
  byId: Map<string, ResolvedBranch>,
): ResolvedBranch {
  const parent = branch.parent ? (byId.get(branch.parent) ?? null) : null;
  const cp = findCheckpoint(parent, branch.checkpoint);
  const startAt = cp?.at ?? branch.tasks[0]?.start ?? 0;
  const endAt = branch.tasks.reduce((max, t) => Math.max(max, t.end), startAt);
  const restored = resolveRestored(branch, parent, cp);
  return {
    branch,
    index,
    tone: branch.tone ?? DEFAULT_TONES[index % DEFAULT_TONES.length]!,
    startAt,
    endAt,
    parentIndex: parent?.index ?? null,
    parentCp: cp,
    cutoffAt: null,
    restoredTokens: restored,
    ownTokens: 0,
    droppedTokens: 0,
    totalTokens: restored + sumTaskTokens(branch),
    usedCpIds: new Set(),
    siblingDelta: null,
  };
}

function pickWinningTarget(lanes: readonly ResolvedBranch[]): string | null {
  for (let i = lanes.length - 1; i >= 0; i--) {
    if (lanes[i]?.branch.result?.ok) return lanes[i]!.branch.id;
  }
  return lanes[lanes.length - 1]?.branch.id ?? null;
}

export function getLineageIds(
  lanes: readonly ResolvedBranch[],
  targetId: string | null,
): Set<string> {
  const set = new Set<string>();
  if (!targetId) return set;
  let current = lanes.find((lane) => lane.branch.id === targetId);
  while (current) {
    set.add(current.branch.id);
    current = current.parentIndex === null ? undefined : lanes[current.parentIndex];
  }
  return set;
}

export function buildRunModel(branches: readonly RewindBranch[]): RunModel {
  const byId = new Map<string, ResolvedBranch>();
  const lanes: ResolvedBranch[] = [];
  let maxEnd = 10;
  let costSum = 0;
  let hasCost = false;

  branches.forEach((branch, index) => {
    const lane = resolveLane(branch, index, byId);
    maxEnd = Math.max(maxEnd, lane.endAt);
    if (branch.costUsd !== undefined) {
      costSum += branch.costUsd;
      hasCost = true;
    }
    byId.set(branch.id, lane);
    lanes.push(lane);
  });

  assignCutoffs(lanes, new Map());
  const phases = buildPhases(lanes);
  const totalSec = Math.ceil(maxEnd);
  return {
    lanes,
    totalSec,
    axisSec: Math.ceil(totalSec * 1.28),
    rewindCount: Math.max(0, lanes.length - 1),
    phases,
    playbackDuration: phases[phases.length - 1]?.clockEnd ?? 0,
    finalOk: Boolean(lanes.some((l) => l.branch.result?.ok)),
    winningIds: getLineageIds(lanes, pickWinningTarget(lanes)),
    totalDroppedTokens: lanes.reduce((acc, l) => acc + l.droppedTokens, 0),
    totalCostUsd: hasCost ? costSum : null,
  };
}

export {
  DEFAULT_REWIND_BRANCHES_LABELS,
  buildTicks,
  computeLiveContext,
  defaultFormatRewindValue,
  formatClock,
  formatTokens,
  getAnnouncement,
  samplePlayback,
  stepRewindClock,
} from "./rewind-branches.playback.js";
