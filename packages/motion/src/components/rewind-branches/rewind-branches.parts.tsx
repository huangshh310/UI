import { cn } from "@matt-ui/utils";
import { History, Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import type { PlaybackMode, ResolvedBranch } from "./rewind-branches.model.js";
import type {
  RewindBranchesLabels,
  RewindFormatUnit,
  RewindTone,
} from "./rewind-branches.types.js";
import { rwbBar, rwbChipBtn, rwbClock, rwbIconBtn, TONE_HEX } from "./rewind-branches.variants.js";

export const FORK_ARM_PX = 16;
export const LANE_CENTER_Y = 38;

function markSeed(id: string) {
  let seed = 0;
  for (let i = 0; i < id.length; i++) seed = Math.imul(31, seed) + id.charCodeAt(i);
  return seed;
}

function PixelCell({ index, animate }: { index: number; animate: boolean }) {
  const r = Math.floor(index / 3);
  const c = index % 3;
  return (
    <motion.rect
      x={c * 4.5}
      y={r * 4.5}
      width="3"
      height="3"
      rx="0.6"
      initial={false}
      animate={animate ? { opacity: [0.35, 1, 0.35] } : { opacity: 1 }}
      transition={
        animate ? { duration: 1.0, repeat: Infinity, delay: (r + c) * 0.12 } : { duration: 0.15 }
      }
    />
  );
}

export function PixelMark(props: {
  seedId: string;
  tone: RewindTone;
  busy?: boolean;
  gone?: boolean;
  reduced?: boolean;
}) {
  const seed = markSeed(props.seedId);
  const animate = Boolean(props.busy && !props.reduced && !props.gone);
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-3.5 shrink-0 items-center justify-center transition-opacity duration-(--ui-duration-fast)",
        props.gone && "opacity-45",
      )}
      style={{ color: TONE_HEX[props.tone] }}
    >
      <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
        {Array.from({ length: 9 }, (_, i) =>
          ((seed >>> i) & 1) === 1 || i === 4 ? (
            <PixelCell key={i} index={i} animate={animate} />
          ) : null,
        )}
      </svg>
    </span>
  );
}

function StatusSummary(props: {
  mode: PlaybackMode;
  activeName: string;
  targetCpLabel: string | null;
  rewindCount: number;
  finalOk: boolean;
  labels: RewindBranchesLabels;
}) {
  if (props.mode === "rewind") {
    return (
      <span className="hidden min-w-0 flex-1 items-center gap-1.5 truncate text-xs font-medium text-warning @min-[35rem]/rewind:inline-flex">
        <RotateCcw size={12} aria-hidden="true" className="shrink-0" />
        <span className="truncate">
          {props.labels.rewindingTo(props.targetCpLabel ?? props.labels.checkpointFallback)}
        </span>
      </span>
    );
  }
  if (props.mode === "running" || props.mode === "pause") {
    return (
      <span className="hidden min-w-0 flex-1 items-center gap-1.5 truncate text-xs text-muted-foreground @min-[35rem]/rewind:inline-flex">
        <span aria-hidden="true" className="inline-block size-1.5 shrink-0 rounded-full bg-trail" />
        <span className="truncate">{props.labels.branchRunning(props.activeName)}</span>
      </span>
    );
  }
  const text = props.finalOk
    ? props.labels.passedAfterRewinds(props.rewindCount)
    : props.labels.endedWithRewinds(props.rewindCount);
  return (
    <span className="hidden min-w-0 flex-1 items-center gap-1.5 truncate text-xs text-muted-foreground @min-[35rem]/rewind:inline-flex">
      <span
        aria-hidden="true"
        className={cn(
          "inline-block size-1.5 shrink-0 rounded-full",
          props.finalOk ? "bg-kept" : "bg-muted-foreground",
        )}
      />
      <span className="truncate">{text}</span>
    </span>
  );
}

interface HeaderControlsProps {
  speed: number;
  playing: boolean;
  labels: RewindBranchesLabels;
  onCycleSpeed: () => void;
  onStep: (dir: -1 | 1) => void;
  onTogglePlay: () => void;
}

function HeaderControls(props: HeaderControlsProps) {
  return (
    <>
      <div className="hidden items-center gap-1 @min-[35rem]/rewind:inline-flex">
        <button
          type="button"
          aria-label={props.labels.cycleSpeedAriaLabel(props.speed)}
          onClick={props.onCycleSpeed}
          className={cn(rwbChipBtn, "h-7 px-1.5 font-medium tabular-nums")}
        >
          {props.speed}x
        </button>
        <button
          type="button"
          aria-label={props.labels.prevRewindAriaLabel}
          onClick={() => props.onStep(-1)}
          className={rwbIconBtn}
        >
          <SkipBack size={12} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={props.labels.nextRewindAriaLabel}
          onClick={() => props.onStep(1)}
          className={rwbIconBtn}
        >
          <SkipForward size={12} aria-hidden="true" />
        </button>
      </div>
      <button
        type="button"
        aria-label={props.playing ? props.labels.pausePlayback : props.labels.playPlayback}
        onClick={props.onTogglePlay}
        className={rwbIconBtn}
      >
        {props.playing ? (
          <Pause size={12} fill="currentColor" aria-hidden="true" />
        ) : (
          <Play size={12} fill="currentColor" aria-hidden="true" />
        )}
      </button>
    </>
  );
}

export function RunHeaderFrame({ title }: { title: ReactNode }) {
  return (
    <header data-slot="rewind-branches-header" className={rwbBar}>
      <History size={15} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      <span className="max-w-[70%] truncate text-[0.8125rem] leading-5 font-medium text-card-foreground group-data-[surface=classic]/rewind:font-semibold">
        {title}
      </span>
    </header>
  );
}

export function RunHeader(props: {
  title: ReactNode;
  mode: PlaybackMode;
  activeName: string;
  targetCpLabel: string | null;
  rewindCount: number;
  finalOk: boolean;
  displayTime: number;
  totalSec: number;
  speed: number;
  playing: boolean;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
  onCycleSpeed: () => void;
  onStep: (dir: -1 | 1) => void;
  onTogglePlay: () => void;
}) {
  return (
    <header data-slot="rewind-branches-header" className={rwbBar}>
      <History size={15} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      <span className="max-w-[44%] truncate text-[0.8125rem] leading-5 font-medium text-card-foreground group-data-[surface=classic]/rewind:font-semibold">
        {props.title}
      </span>
      <StatusSummary {...props} />
      <span className={cn(rwbClock, "ms-auto")}>
        {props.formatValue(props.displayTime, "seconds")} /{" "}
        {props.formatValue(props.totalSec, "seconds")}
      </span>
      <HeaderControls {...props} />
    </header>
  );
}

export function ForkLines(props: {
  lanes: readonly ResolvedBranch[];
  rowMap: ReadonlyMap<string, number>;
  axisSec: number;
  laneHeight: number;
  lineage: ReadonlySet<string>;
  activeIndex: number;
  mode: PlaybackMode;
  reduced: boolean;
}) {
  const visible = props.lanes.filter(
    (lane) =>
      lane.parentIndex !== null &&
      lane.parentCp !== null &&
      props.rowMap.has(lane.branch.id) &&
      (props.mode === "done" || lane.index <= props.activeIndex),
  );
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1]">
      {visible.map((lane) => {
        const parentRow = props.rowMap.get(props.lanes[lane.parentIndex!]!.branch.id);
        const childRow = props.rowMap.get(lane.branch.id);
        if (parentRow === undefined || childRow === undefined) return null;
        const faded = props.lineage.size > 0 && !props.lineage.has(lane.branch.id);
        return (
          <motion.div
            key={lane.branch.id}
            initial={props.reduced ? false : { scaleY: 0, opacity: 0 }}
            animate={{ scaleY: 1, opacity: faded ? 0.25 : 0.85 }}
            transition={props.reduced ? { duration: 0 } : { duration: 0.24, ease: "easeOut" }}
            style={{
              left: `${(lane.parentCp!.at / props.axisSec) * 100}%`,
              top: parentRow * props.laneHeight + LANE_CENTER_Y,
              height: Math.max(8, (childRow - parentRow) * props.laneHeight),
              width: FORK_ARM_PX,
              borderColor: TONE_HEX[lane.tone],
            }}
            className="absolute origin-top rounded-bl-[8px] border-0 border-b-[1.5px] border-l-[1.5px] border-solid"
          />
        );
      })}
    </div>
  );
}

export function Playhead(props: {
  time: number;
  axisSec: number;
  mode: PlaybackMode;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
}) {
  if (props.mode === "done") return null;
  const left = Math.max(0, Math.min(100, (props.time / props.axisSec) * 100));
  const rewinding = props.mode === "rewind";
  return (
    <div
      aria-hidden="true"
      style={{ left: `${left}%` }}
      className={cn(
        "pointer-events-none absolute -top-1 bottom-0 z-[4] w-px",
        rewinding ? "bg-warning/75" : "bg-trail/70",
      )}
    >
      <span
        className={cn(
          "absolute -top-4 left-1/2 inline-flex h-4 min-w-5 -translate-x-1/2 items-center justify-center overflow-hidden rounded-[5px] text-[10px] leading-none font-medium shadow-2xs ring-1 group-data-[surface=classic]/rewind:rounded-full",
          rewinding
            ? "bg-card text-warning ring-warning/40"
            : "bg-trail-strong px-1.5 text-trail-foreground ring-trail-strong",
        )}
      >
        {rewinding ? (
          <span className="inline-flex size-full items-center justify-center bg-warning/14 px-1.5">
            <RotateCcw size={9} />
          </span>
        ) : (
          props.formatValue(props.time, "seconds")
        )}
      </span>
    </div>
  );
}
