import { cn } from "@matt-ui/utils";
import type { PlaybackMode, PlaybackSample, ResolvedBranch } from "./rewind-branches.model.js";
import { FORK_ARM_PX, LANE_CENTER_Y } from "./rewind-branches.parts.js";
import type {
  RewindBranchesLabels,
  RewindCheckpoint,
  RewindFormatUnit,
  RewindTask,
} from "./rewind-branches.types.js";
import { TONE_HEX, TONE_TASK } from "./rewind-branches.variants.js";

export function isPastLane(mode: PlaybackMode, laneIndex: number, activeIndex: number) {
  return mode === "done" || laneIndex < activeIndex;
}

function computeEraseState(
  task: RewindTask,
  afterCutoff: boolean,
  past: boolean,
  rewindingThis: boolean,
  playTime: number,
) {
  if (!afterCutoff) return { fullyGone: false, sweeping: false, keptRatio: 1 };
  if (past || (rewindingThis && playTime <= task.start)) {
    return { fullyGone: true, sweeping: false, keptRatio: 0 };
  }
  if (rewindingThis && playTime < task.end) {
    return {
      fullyGone: false,
      sweeping: true,
      keptRatio: (playTime - task.start) / Math.max(0.001, task.end - task.start),
    };
  }
  return { fullyGone: false, sweeping: false, keptRatio: 1 };
}

function computeTaskState(task: RewindTask, lane: ResolvedBranch, snap: PlaybackSample) {
  const past = isPastLane(snap.mode, lane.index, snap.activeIndex);
  const runningThis = snap.mode === "running" && lane.index === snap.activeIndex;
  const rewindingThis = snap.mode === "rewind" && lane.index === snap.activeIndex;
  const afterCutoff = lane.cutoffAt !== null && task.start >= lane.cutoffAt;
  const erase = computeEraseState(task, afterCutoff, past, rewindingThis, snap.time);
  const visibleEnd = runningThis ? Math.min(task.end, Math.max(task.start, snap.time)) : task.end;
  return { ...erase, visibleEnd, live: runningThis && snap.time < task.end };
}

export function TaskBlock(props: {
  task: RewindTask;
  isFirstForked: boolean;
  lane: ResolvedBranch;
  axisSec: number;
  snap: PlaybackSample;
  selected: boolean;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
  onSelect: () => void;
}) {
  const { task, lane, axisSec, snap } = props;
  const st = computeTaskState(task, lane, snap);
  const leftPct = (task.start / axisSec) * 100;
  const widthPct = Math.max(0.8, ((st.visibleEnd - task.start) / axisSec) * 100);
  const padLeft = props.isFirstForked ? FORK_ARM_PX : 2;
  const dimmedText = st.fullyGone || (st.sweeping && st.keptRatio < 0.45);
  return (
    <button
      type="button"
      aria-expanded={props.selected}
      title={`${task.label} · ${props.formatValue(task.start, "seconds")}–${props.formatValue(task.end, "seconds")}`}
      onClick={props.onSelect}
      style={{
        left: `calc(${leftPct}% + ${padLeft}px)`,
        width: `max(12px, calc(${widthPct}% - ${padLeft + 2}px))`,
      }}
      className={cn(
        "m-0 absolute top-[26px] flex h-[24px] cursor-pointer appearance-none items-center overflow-hidden rounded-[6px] border-0 px-2 text-start font-sans text-[11px] leading-4 font-medium whitespace-nowrap ring-1 transition-colors duration-(--ui-duration-fast) focus-visible:z-[5] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring group-data-[surface=classic]/rewind:rounded-[7px] motion-reduce:transition-none",
        dimmedText ? "bg-muted/65 text-muted-foreground ring-border" : TONE_TASK[lane.tone],
        (st.live || props.selected) && "ring-2 ring-ring",
      )}
    >
      {st.sweeping && (
        <span
          aria-hidden="true"
          style={{ width: `${(1 - st.keptRatio) * 100}%` }}
          className="pointer-events-none absolute inset-y-0 right-0 bg-muted/85"
        />
      )}
      <span className="relative z-[1] hidden truncate @min-[35rem]/rewind:inline">
        {task.label}
      </span>
    </button>
  );
}

function resolveCheckpointVisual(cp: RewindCheckpoint, lane: ResolvedBranch, snap: PlaybackSample) {
  const past = isPastLane(snap.mode, lane.index, snap.activeIndex);
  const reached = past || snap.mode !== "running" || snap.time >= cp.at;
  const used = past && lane.usedCpIds.has(cp.id);
  const gone = past && lane.cutoffAt !== null && cp.at > lane.cutoffAt;
  return { reached, used, color: gone ? "var(--ui-input)" : TONE_HEX[lane.tone] };
}

export function CheckpointNode(props: {
  cp: RewindCheckpoint;
  lane: ResolvedBranch;
  axisSec: number;
  snap: PlaybackSample;
  isTarget: boolean;
  selected: boolean;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
  onSelect: () => void;
}) {
  const { cp, lane, axisSec, isTarget, selected, labels, formatValue } = props;
  const vis = resolveCheckpointVisual(cp, lane, props.snap);
  if (!vis.reached) return null;
  const clockText = formatValue(cp.at, "seconds");
  return (
    <div
      style={{ left: `${(cp.at / axisSec) * 100}%`, top: LANE_CENTER_Y }}
      className="absolute z-[3] -translate-x-1/2 -translate-y-1/2"
    >
      <button
        type="button"
        aria-label={labels.checkpointAriaLabel(cp.label, clockText)}
        aria-expanded={selected}
        title={`${labels.checkpointPrefix(cp.label)} · ${clockText}`}
        onClick={props.onSelect}
        className="m-0 inline-flex size-4 cursor-pointer appearance-none items-center justify-center rounded-sm border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <span
          style={{
            borderColor: isTarget || selected ? "var(--ui-warning)" : vis.color,
            backgroundColor: vis.used ? vis.color : "var(--ui-card)",
          }}
          className={cn(
            "block size-[8px] rounded-[2px] border-[1.5px] border-solid transition-transform duration-(--ui-duration-fast)",
            (isTarget || selected) && "scale-125",
          )}
        />
      </button>
      {isTarget && (
        <span className="pointer-events-none absolute top-4 left-1/2 z-[5] -translate-x-1/2 overflow-hidden rounded-[5px] bg-card text-[11px] leading-4 font-medium whitespace-nowrap text-warning shadow-2xs ring-1 ring-warning/35 group-data-[surface=classic]/rewind:rounded-full">
          <span className="block bg-warning/14 px-2 py-0.5">{cp.label}</span>
        </span>
      )}
    </div>
  );
}
