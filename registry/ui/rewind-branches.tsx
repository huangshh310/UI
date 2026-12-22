// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  AlertCircle,
  Bookmark,
  Check,
  FileCode2,
  Filter,
  GitBranch,
  History,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export const rwbRoot =
  "@container/rewind group/rewind mx-auto box-border w-full max-w-[46.5rem] min-w-0 font-sans text-xs leading-4 text-card-foreground tabular-nums [direction:ltr] [&_*]:box-border";

export const rwbFrame =
  "flex flex-col group-data-[surface=classic]/rewind:rounded-2xl group-data-[surface=classic]/rewind:bg-muted group-data-[surface=classic]/rewind:p-1.5 group-data-[surface=classic]/rewind:pt-0 group-data-[surface=classic]/rewind:ring-1 group-data-[surface=classic]/rewind:ring-border dark:group-data-[surface=classic]/rewind:bg-card/85";

export const rwbCard =
  "relative z-[1] overflow-hidden rounded-xl bg-card shadow-xs ring-1 ring-border group-data-[surface=classic]/rewind:contents";

export const rwbBar =
  "flex min-h-11 items-center gap-2 border-0 border-b border-solid border-border px-3.5 py-2 @min-[35rem]/rewind:gap-2.5 @min-[35rem]/rewind:px-4 group-data-[surface=classic]/rewind:border-b-0 group-data-[surface=classic]/rewind:px-2.5";

export const rwbBody =
  "relative px-3.5 pt-9 pb-3 @min-[35rem]/rewind:px-5 group-data-[surface=classic]/rewind:overflow-hidden group-data-[surface=classic]/rewind:rounded-xl group-data-[surface=classic]/rewind:bg-card group-data-[surface=classic]/rewind:shadow-xs group-data-[surface=classic]/rewind:ring-1 group-data-[surface=classic]/rewind:ring-border dark:group-data-[surface=classic]/rewind:bg-muted/75";

export const rwbIconBtn =
  "m-0 inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-muted/65 p-0 text-foreground transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring active:bg-accent disabled:cursor-not-allowed disabled:opacity-45 group-data-[surface=classic]/rewind:rounded-lg group-data-[surface=classic]/rewind:bg-card group-data-[surface=classic]/rewind:shadow-2xs group-data-[surface=classic]/rewind:ring-1 group-data-[surface=classic]/rewind:ring-border group-data-[surface=classic]/rewind:hover:bg-accent motion-reduce:transition-none";

export const rwbChipBtn =
  "m-0 inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-muted/70 px-2 font-sans text-[11px] leading-4 font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring group-data-[surface=classic]/rewind:rounded-full group-data-[surface=classic]/rewind:bg-card group-data-[surface=classic]/rewind:ring-1 group-data-[surface=classic]/rewind:ring-border motion-reduce:transition-none";

export const rwbClock =
  "inline-flex shrink-0 items-center rounded-md bg-muted/70 px-2 py-1 text-xs leading-4 font-medium text-muted-foreground tabular-nums group-data-[surface=classic]/rewind:rounded-full group-data-[surface=classic]/rewind:bg-card group-data-[surface=classic]/rewind:px-2.5 group-data-[surface=classic]/rewind:ring-1 group-data-[surface=classic]/rewind:ring-border";

export const rwbInspector =
  "border-0 border-t border-solid border-border bg-muted/35 px-3.5 py-2.5 @min-[35rem]/rewind:px-5 group-data-[surface=classic]/rewind:mt-1.5 group-data-[surface=classic]/rewind:rounded-xl group-data-[surface=classic]/rewind:border-0 group-data-[surface=classic]/rewind:bg-card group-data-[surface=classic]/rewind:ring-1 group-data-[surface=classic]/rewind:ring-border dark:bg-background/45 dark:group-data-[surface=classic]/rewind:bg-muted/75";

export const rwbTray =
  "relative z-0 -mt-3 rounded-b-xl bg-muted/55 px-3.5 pt-6 pb-3.5 ring-1 ring-border @min-[35rem]/rewind:px-5 group-data-[surface=classic]/rewind:mt-0 group-data-[surface=classic]/rewind:rounded-none group-data-[surface=classic]/rewind:bg-transparent group-data-[surface=classic]/rewind:px-2.5 group-data-[surface=classic]/rewind:pt-3 group-data-[surface=classic]/rewind:pb-2 group-data-[surface=classic]/rewind:ring-0 dark:bg-background/70";

export const TONE_HEX: Record<RewindTone, string> = {
  blue: "var(--ui-trail)",
  purple: "var(--ui-context-file)",
  teal: "var(--ui-context-tool)",
  orange: "var(--ui-conflict)",
  pink: "var(--ui-context-user)",
  green: "var(--ui-kept)",
};

export const TONE_TASK: Record<RewindTone, string> = {
  blue: "bg-trail/12 text-trail-strong ring-trail/30 dark:bg-trail/18 dark:ring-trail/40",
  purple:
    "bg-context-file/12 text-info ring-context-file/30 dark:bg-context-file/18 dark:ring-context-file/40",
  teal: "bg-context-tool/12 text-commit-feature ring-context-tool/30 dark:bg-context-tool/18 dark:ring-context-tool/40",
  orange: "bg-conflict/12 text-warning ring-conflict/30 dark:bg-conflict/18 dark:ring-conflict/40",
  pink: "bg-context-user/12 text-commit-release ring-context-user/30 dark:bg-context-user/18 dark:ring-context-user/40",
  green: "bg-kept/12 text-success ring-kept/30 dark:bg-kept/18 dark:ring-kept/40",
};

export const TONE_SOLID: Record<RewindTone, string> = {
  blue: "bg-trail",
  purple: "bg-context-file",
  teal: "bg-context-tool",
  orange: "bg-conflict",
  pink: "bg-context-user",
  green: "bg-kept",
};

export const TONE_SOFT: Record<RewindTone, string> = {
  blue: "bg-trail/38",
  purple: "bg-context-file/38",
  teal: "bg-context-tool/38",
  orange: "bg-conflict/38",
  pink: "bg-context-user/38",
  green: "bg-kept/38",
};

export const DEFAULT_TONES: readonly RewindTone[] = [
  "blue",
  "purple",
  "teal",
  "orange",
  "pink",
  "green",
];
export type RewindTone = "blue" | "purple" | "teal" | "orange" | "pink" | "green";
export type RewindSurface = "clean" | "classic";
export type RewindFormatUnit = "tokens" | "cost" | "seconds";

export interface RewindTask {
  id: string;
  label: string;
  start: number;
  end: number;
  failed?: boolean;
  tokens?: number;
  detail?: string;
  error?: string;
}

export interface RewindCheckpoint {
  id: string;
  at: number;
  label: string;
  summary?: string;
  reason?: string;
  filesChanged?: number;
}

export interface RewindResult {
  ok: boolean;
  label: string;
}

export interface RewindBranch {
  id: string;
  name: string;
  parent?: string;
  checkpoint?: string;
  tone?: RewindTone;
  base?: number;
  costUsd?: number;
  tasks: readonly RewindTask[];
  checkpoints?: readonly RewindCheckpoint[];
  result?: RewindResult;
}

export type RewindBranchesData = readonly RewindBranch[];

export interface RewindBranchesLabels extends DataStateLabels {
  title: string;
  scrubAriaLabel: string;
  rewindingTo: (cpLabel: string) => string;
  checkpointFallback: string;
  branchRunning: (name: string) => string;
  passedAfterRewinds: (count: number) => string;
  endedWithRewinds: (count: number) => string;
  cycleSpeedAriaLabel: (speed: number) => string;
  prevRewindAriaLabel: string;
  nextRewindAriaLabel: string;
  pausePlayback: string;
  playPlayback: string;
  discardedBadge: string;
  closeDetail: string;
  rerunFromCheckpoint: string;
  checkpointPrefix: (label: string) => string;
  checkpointAriaLabel: (label: string, time: string) => string;
  filesChanged: (count: number) => string;
  checkpointForked: string;
  checkpointUnused: string;
  notStarted: string;
  restoredTokens: (formatted: string) => string;
  ownTokens: (formatted: string) => string;
  droppedTokens: (formatted: string) => string;
  rewindDropped: (formatted: string) => string;
  totalDropped: (formatted: string) => string;
  limitLabel: (formatted: string) => string;
  contextWindowTitle: string;
  onlyWinning: string;
  announcedRewind: (cpLabel: string) => string;
  announcedDone: (count: number) => string;
}

export interface RewindBranchesBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 顶栏展示的运行标题 */
  title?: ReactNode;
  /** 兼容旧用法的分支列表；推荐使用 data + adapter */
  branches?: readonly RewindBranch[];
  agentId?: string;
  contextLimit?: number;
  /** 受控播放倍速 */
  speed?: number;
  /** 非受控初始播放倍速 */
  defaultSpeed?: number;
  /** 倍速变化回调 */
  onSpeedChange?: (speed: number) => void;
  speeds?: readonly number[];
  /** 受控仅看生效路径开关 */
  onlyWinning?: boolean;
  /** 非受控初始仅看生效路径开关 */
  defaultOnlyWinning?: boolean;
  /** 仅看生效路径变化回调 */
  onOnlyWinningChange?: (onlyWinning: boolean) => void;
  /** 受控锁定的分支 ID */
  lockedBranchId?: string | null;
  /** 非受控初始锁定的分支 ID */
  defaultLockedBranchId?: string | null;
  /** 锁定分支变化回调 */
  onLockedBranchIdChange?: (branchId: string | null) => void;
  autoPlay?: boolean;
  showCost?: boolean;
  /** 覆盖 token、费用与时长数值的格式化 */
  formatValue?: (value: number, unit: RewindFormatUnit) => string;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<RewindBranchesLabels>;
  /** 点击检查点详情内「从此检查点重新运行」回调；未提供时不渲染该按钮 */
  onRewind?: (branchId: string, checkpointId: string) => void;
  surface?: RewindSurface;
}

export type RewindBranchesProps<TSource = RewindBranchesData> = RewindBranchesBaseProps &
  DataSourceProps<RewindBranchesData, TSource>;
const LANE_HEIGHT = 58;

function ScrubTrack({
  clock,
  duration,
  displayTime,
  labels,
  formatValue,
  onScrub,
}: {
  clock: number;
  duration: number;
  displayTime: number;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
  onScrub: (next: number) => void;
}) {
  if (duration <= 0) return null;
  const pct = Math.max(0, Math.min(100, (clock / duration) * 100));
  return (
    <div className="relative -mt-6 mb-2 flex h-4 items-center">
      <div
        aria-hidden="true"
        className="pointer-events-none h-[3px] w-full overflow-hidden rounded-full bg-border"
      >
        <span className="block h-full bg-trail/55" style={{ width: `${pct}%` }} />
      </div>
      <input
        type="range"
        min={0}
        max={duration}
        step={0.05}
        value={Math.min(duration, Math.max(0, clock))}
        aria-label={labels.scrubAriaLabel}
        aria-valuetext={formatValue(displayTime, "seconds")}
        onChange={(e) => onScrub(Number(e.currentTarget.value))}
        className="absolute inset-0 m-0 h-full w-full cursor-pointer opacity-0 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      />
    </div>
  );
}

function TimeTicks({
  totalSec,
  axisSec,
  formatValue,
}: {
  totalSec: number;
  axisSec: number;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
}) {
  const ticks = useMemo(() => buildTicks(totalSec), [totalSec]);
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none relative h-0">
        {ticks.map((t, i) => (
          <span
            key={t}
            style={{ left: `${(t / axisSec) * 100}%` }}
            className={cn(
              "absolute -top-4 text-[11px] leading-3 text-muted-foreground tabular-nums",
              i > 0 && "-translate-x-1/2",
            )}
          >
            {formatValue(t, "seconds")}
          </span>
        ))}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {ticks.slice(1).map((t) => (
          <span
            key={t}
            style={{ left: `${(t / axisSec) * 100}%` }}
            className="absolute inset-y-0 border-0 border-l border-dashed border-border"
          />
        ))}
      </div>
    </>
  );
}

function LaneGuides({ count }: { count: number }) {
  if (count <= 1) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {Array.from({ length: count - 1 }, (_, i) => (
        <span
          key={i}
          style={{ top: (i + 1) * LANE_HEIGHT - 1 }}
          className="absolute inset-x-0 border-0 border-b border-solid border-border/80"
        />
      ))}
    </div>
  );
}

function useLaneKeyNav(
  rootRef: React.RefObject<HTMLDivElement | null>,
  st: ReturnType<typeof useRewindState>,
) {
  return useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, branchId: string) => {
      if (e.key === "Escape") return st.clearLocks();
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const list = st.visibleLanes;
      const idx = list.findIndex((l) => l.branch.id === branchId);
      const next = list[(idx + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length];
      if (!next) return;
      rootRef.current
        ?.querySelector<HTMLButtonElement>(`[data-branch-btn="${next.branch.id}"]`)
        ?.focus();
    },
    [rootRef, st],
  );
}

interface TimelineCanvasProps {
  st: ReturnType<typeof useRewindState>;
  agentId: string;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
}

function CanvasLanes({
  st,
  agentId,
  labels,
  formatValue,
  onKeyNav,
}: TimelineCanvasProps & {
  onKeyNav: (e: KeyboardEvent<HTMLButtonElement>, branchId: string) => void;
}) {
  return st.visibleLanes.map((lane: ResolvedBranch, rowIndex: number) => (
    <LaneRow
      key={lane.branch.id}
      lane={lane}
      rowIndex={rowIndex}
      agentId={agentId}
      axisSec={st.model.axisSec}
      laneHeight={LANE_HEIGHT}
      snap={st.snap}
      lineage={st.lineage}
      lockedId={st.lockedId}
      inspector={st.inspector}
      reduced={st.reduced}
      labels={labels}
      formatValue={formatValue}
      onHoverBranch={st.setHoveredId}
      onToggleLock={st.toggleLock}
      onInspect={st.setInspector}
      onKeyNav={onKeyNav}
    />
  ));
}

function TimelineCanvas({ st, agentId, labels, formatValue }: TimelineCanvasProps) {
  const { model, snap, visibleLanes, rowMap } = st;
  const rootRef = useRef<HTMLDivElement>(null);
  const handleKeyNav = useLaneKeyNav(rootRef, st);
  return (
    <div ref={rootRef} data-slot="rewind-branches-canvas" className={rwbBody}>
      <ScrubTrack
        clock={st.pb.clock}
        duration={model.playbackDuration}
        displayTime={snap.time}
        labels={labels}
        formatValue={formatValue}
        onScrub={st.pb.scrub}
      />
      <div className="relative mt-4" style={{ height: visibleLanes.length * LANE_HEIGHT }}>
        <TimeTicks totalSec={model.totalSec} axisSec={model.axisSec} formatValue={formatValue} />
        <LaneGuides count={visibleLanes.length} />
        <ForkLines
          lanes={model.lanes}
          rowMap={rowMap}
          axisSec={model.axisSec}
          laneHeight={LANE_HEIGHT}
          lineage={st.lineage}
          activeIndex={snap.activeIndex}
          mode={snap.mode}
          reduced={st.reduced}
        />
        <CanvasLanes
          st={st}
          agentId={agentId}
          labels={labels}
          formatValue={formatValue}
          onKeyNav={handleKeyNav}
        />
        <Playhead
          time={snap.time}
          axisSec={model.axisSec}
          mode={snap.mode}
          formatValue={formatValue}
        />
      </div>
    </div>
  );
}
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

function useRafClock(
  playing: boolean,
  duration: number,
  speed: number,
  setClock: React.Dispatch<React.SetStateAction<number>>,
  onFinish: () => void,
) {
  useEffect(() => {
    if (!playing || duration <= 0) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = ((now - last) / 1000) * speed;
      last = now;
      setClock((prev) => {
        if (prev + dt >= duration) {
          onFinish();
          return duration;
        }
        return prev + dt;
      });
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [playing, duration, speed, setClock, onFinish]);
}

function usePlaybackState(
  model: RunModel,
  controlledSpeed: number | undefined,
  initialSpeed: number,
  onSpeedChange: ((speed: number) => void) | undefined,
  autoPlay: boolean,
  reduced: boolean,
) {
  const duration = model.playbackDuration;
  const [manualPlay, setManualPlay] = useState<boolean | null>(null);
  const [clock, setClock] = useState(() => (autoPlay ? 0 : duration));
  const [innerSpeed, setInnerSpeed] = useState(initialSpeed);
  const speed = controlledSpeed ?? innerSpeed;
  const playing = manualPlay ?? (autoPlay && !reduced);
  const stopPlaying = useCallback(() => setManualPlay(false), []);

  useRafClock(playing, duration, speed, setClock, stopPlaying);

  const setSpeed = useCallback(
    (next: number) => {
      if (controlledSpeed === undefined) setInnerSpeed(next);
      onSpeedChange?.(next);
    },
    [controlledSpeed, onSpeedChange],
  );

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

function useInteractionState(raw: RewindBranchesBaseProps) {
  const {
    lockedBranchId,
    defaultLockedBranchId,
    onLockedBranchIdChange,
    onlyWinning: controlledWinning,
    defaultOnlyWinning,
    onOnlyWinningChange,
  } = raw;
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [innerLockedId, setInnerLockedId] = useState<string | null>(defaultLockedBranchId ?? null);
  const [inspector, setInspector] = useState<InspectorTarget>(null);
  const [innerOnlyWinning, setInnerOnlyWinning] = useState(defaultOnlyWinning ?? false);

  const lockedId = lockedBranchId !== undefined ? lockedBranchId : innerLockedId;
  const onlyWinning = controlledWinning ?? innerOnlyWinning;

  const toggleLock = useCallback(
    (id: string) => {
      const next = lockedId === id ? null : id;
      if (lockedBranchId === undefined) setInnerLockedId(next);
      onLockedBranchIdChange?.(next);
    },
    [lockedId, lockedBranchId, onLockedBranchIdChange],
  );

  const toggleWinning = useCallback(() => {
    const next = !onlyWinning;
    if (controlledWinning === undefined) setInnerOnlyWinning(next);
    onOnlyWinningChange?.(next);
  }, [onlyWinning, controlledWinning, onOnlyWinningChange]);

  const clearLocks = useCallback(() => {
    if (lockedBranchId === undefined) setInnerLockedId(null);
    onLockedBranchIdChange?.(null);
    setInspector(null);
  }, [lockedBranchId, onLockedBranchIdChange]);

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

function useRewindState(branches: readonly RewindBranch[], raw: RewindBranchesBaseProps) {
  const reduced = useReducedMotionPref();
  const ui = useInteractionState(raw);
  const model = useMemo(() => buildRunModel(branches), [branches]);
  const speeds = raw.speeds?.length ? raw.speeds : DEFAULT_SPEEDS;
  const pb = usePlaybackState(
    model,
    raw.speed,
    raw.defaultSpeed ?? speeds[speeds.length - 1]!,
    raw.onSpeedChange,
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
type InspectorTarget =
  | { kind: "task"; branchId: string; taskId: string }
  | { kind: "checkpoint"; branchId: string; checkpointId: string }
  | null;

function resolveTarget(lanes: readonly ResolvedBranch[], target: InspectorTarget) {
  if (!target) return null;
  const lane = lanes.find((l) => l.branch.id === target.branchId);
  if (!lane) return null;
  if (target.kind === "task") {
    const task = lane.branch.tasks.find((t) => t.id === target.taskId);
    return task ? { kind: "task" as const, lane, task } : null;
  }
  const cp = (lane.branch.checkpoints ?? []).find((c) => c.id === target.checkpointId);
  return cp ? { kind: "checkpoint" as const, lane, cp } : null;
}

interface TaskDetailProps {
  lane: ResolvedBranch;
  task: RewindTask;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
  onClose: () => void;
}

function TaskDetail({ lane, task, labels, formatValue, onClose }: TaskDetailProps) {
  const gone = lane.cutoffAt !== null && task.start >= lane.cutoffAt;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <AlertCircle
            size={13}
            aria-hidden="true"
            className={cn("shrink-0", task.failed ? "text-destructive" : "text-muted-foreground")}
          />
          <span className="truncate font-medium text-card-foreground">
            {lane.branch.name} · {task.label}
          </span>
          <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
            {formatValue(task.start, "seconds")}–{formatValue(task.end, "seconds")}
          </span>
          {task.tokens ? (
            <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
              · {formatValue(task.tokens, "tokens")}
            </span>
          ) : null}
          {gone && (
            <span className="shrink-0 rounded-sm bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              {labels.discardedBadge}
            </span>
          )}
        </div>
        <button
          type="button"
          aria-label={labels.closeDetail}
          onClick={onClose}
          className={rwbChipBtn}
        >
          <X size={11} aria-hidden="true" />
        </button>
      </div>
      {task.detail && <p className="m-0 text-xs leading-5 text-muted-foreground">{task.detail}</p>}
      {task.error && (
        <p className="m-0 rounded-md bg-destructive/10 px-2 py-1 text-[11px] leading-4 font-medium text-destructive ring-1 ring-destructive/20">
          {task.error}
        </p>
      )}
    </div>
  );
}

function CheckpointActions({
  branchId,
  cpId,
  labels,
  onRewind,
  onClose,
}: {
  branchId: string;
  cpId: string;
  labels: RewindBranchesLabels;
  onRewind?: (branchId: string, checkpointId: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      {onRewind && (
        <button
          type="button"
          onClick={() => onRewind(branchId, cpId)}
          className="m-0 inline-flex h-6 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-warning/14 px-2 font-sans text-[11px] leading-4 font-medium text-warning ring-1 ring-warning/35 transition-colors hover:bg-warning/20 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring group-data-[surface=classic]/rewind:rounded-full"
        >
          <RotateCcw size={11} aria-hidden="true" />
          {labels.rerunFromCheckpoint}
        </button>
      )}
      <button
        type="button"
        aria-label={labels.closeDetail}
        onClick={onClose}
        className={rwbChipBtn}
      >
        <X size={11} aria-hidden="true" />
      </button>
    </div>
  );
}

interface CheckpointDetailProps {
  lane: ResolvedBranch;
  cp: RewindCheckpoint;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
  onRewind?: (branchId: string, checkpointId: string) => void;
  onClose: () => void;
}

function CheckpointDetail({
  lane,
  cp,
  labels,
  formatValue,
  onRewind,
  onClose,
}: CheckpointDetailProps) {
  const used = lane.usedCpIds.has(cp.id);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <Bookmark size={13} aria-hidden="true" className="shrink-0 text-warning" />
          <span className="truncate font-medium text-card-foreground">
            {labels.checkpointPrefix(cp.label)}
          </span>
          <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
            {lane.branch.name} · {formatValue(cp.at, "seconds")}
          </span>
          {cp.filesChanged !== undefined && (
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground">
              <FileCode2 size={11} aria-hidden="true" />
              {labels.filesChanged(cp.filesChanged)}
            </span>
          )}
          <span className="shrink-0 rounded-sm bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            {used ? labels.checkpointForked : labels.checkpointUnused}
          </span>
        </div>
        <CheckpointActions
          branchId={lane.branch.id}
          cpId={cp.id}
          labels={labels}
          onRewind={onRewind}
          onClose={onClose}
        />
      </div>
      {cp.summary && <p className="m-0 text-xs leading-5 text-muted-foreground">{cp.summary}</p>}
      {cp.reason && (
        <p className="m-0 flex items-start gap-1.5 text-xs leading-5 text-card-foreground">
          <GitBranch size={12} aria-hidden="true" className="mt-0.5 shrink-0 text-trail-strong" />
          <span>{cp.reason}</span>
        </p>
      )}
    </div>
  );
}

interface DetailInspectorProps {
  lanes: readonly ResolvedBranch[];
  target: InspectorTarget;
  reduced: boolean;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
  onRewind?: (branchId: string, checkpointId: string) => void;
  onClose: () => void;
}

function DetailInspector(props: DetailInspectorProps) {
  const resolved = resolveTarget(props.lanes, props.target);
  return (
    <AnimatePresence initial={false}>
      {resolved && (
        <motion.div
          key={
            resolved.kind === "task"
              ? `t-${resolved.task.id}`
              : `c-${resolved.lane.branch.id}-${resolved.cp.id}`
          }
          data-slot="rewind-branches-inspector"
          initial={props.reduced ? false : { height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={props.reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={props.reduced ? { duration: 0 } : { duration: 0.18, ease: "easeOut" }}
          className="overflow-hidden"
        >
          <div className={rwbInspector}>
            {resolved.kind === "task" ? (
              <TaskDetail
                lane={resolved.lane}
                task={resolved.task}
                labels={props.labels}
                formatValue={props.formatValue}
                onClose={props.onClose}
              />
            ) : (
              <CheckpointDetail
                lane={resolved.lane}
                cp={resolved.cp}
                labels={props.labels}
                formatValue={props.formatValue}
                onRewind={props.onRewind}
                onClose={props.onClose}
              />
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function formatDelta(
  delta: SiblingDelta,
  formatValue: (value: number, unit: RewindFormatUnit) => string,
) {
  const parts: string[] = [];
  if (delta.deltaSec !== 0) parts.push(`${delta.deltaSec > 0 ? "+" : ""}${delta.deltaSec}s`);
  if (delta.deltaTokens !== 0) {
    parts.push(
      `${delta.deltaTokens > 0 ? "+" : "-"}${formatValue(Math.abs(delta.deltaTokens), "tokens")}`,
    );
  }
  return parts.join(" · ");
}

function ResultPill({
  result,
  leftPct,
  delta,
  reduced,
  formatValue,
}: {
  result: RewindResult;
  leftPct: number;
  delta: SiblingDelta | null;
  reduced: boolean;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
}) {
  const deltaText = delta ? formatDelta(delta, formatValue) : "";
  return (
    <motion.span
      initial={reduced ? false : { opacity: 0, x: -4 }}
      animate={{ opacity: 1, x: 0 }}
      transition={reduced ? { duration: 0 } : { duration: 0.2 }}
      style={{ left: `calc(${Math.min(78, leftPct)}% + 6px)` }}
      className="absolute top-[28px] inline-flex items-center gap-1.5 whitespace-nowrap"
    >
      <span
        className={cn(
          "inline-flex h-[20px] max-w-[7rem] items-center gap-1 rounded-[5px] px-1.5 text-[11px] leading-4 font-medium ring-1 group-data-[surface=classic]/rewind:rounded-full",
          result.ok
            ? "bg-success/10 text-success ring-success/20"
            : "bg-destructive/10 text-destructive ring-destructive/20",
        )}
      >
        {result.ok ? (
          <Check size={10} aria-hidden="true" className="shrink-0" />
        ) : (
          <X size={10} aria-hidden="true" className="shrink-0" />
        )}
        <span className="truncate">{result.label}</span>
      </span>
      {deltaText && (
        <span className="hidden text-[10px] leading-4 font-medium text-muted-foreground tabular-nums @min-[38rem]/rewind:inline">
          {deltaText}
        </span>
      )}
    </motion.span>
  );
}
function AttemptButton(props: {
  lane: ResolvedBranch;
  agentId: string;
  leftExpr: string;
  busy: boolean;
  locked: boolean;
  reduced: boolean;
  onHoverBranch: (id: string | null) => void;
  onToggleLock: (id: string) => void;
  onKeyNav: (e: KeyboardEvent<HTMLButtonElement>, branchId: string) => void;
}) {
  const { lane } = props;
  const result = lane.branch.result;
  return (
    <button
      type="button"
      data-branch-btn={lane.branch.id}
      aria-label={result ? `${lane.branch.name}，${result.label}` : lane.branch.name}
      aria-pressed={props.locked}
      onMouseEnter={() => props.onHoverBranch(lane.branch.id)}
      onMouseLeave={() => props.onHoverBranch(null)}
      onFocus={() => props.onHoverBranch(lane.branch.id)}
      onBlur={() => props.onHoverBranch(null)}
      onClick={() => props.onToggleLock(lane.branch.id)}
      onKeyDown={(e) => props.onKeyNav(e, lane.branch.id)}
      style={{ left: props.leftExpr }}
      className={cn(
        "m-0 absolute top-[4px] inline-flex h-[18px] cursor-pointer appearance-none items-center gap-1.5 rounded-sm border-0 bg-transparent px-1 font-sans text-xs leading-4 font-medium text-card-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring group-data-[surface=classic]/rewind:font-semibold",
        props.locked && "bg-muted ring-1 ring-ring/50",
      )}
    >
      <PixelMark
        seedId={`${props.agentId}-${lane.branch.id}`}
        tone={lane.tone}
        busy={props.busy}
        reduced={props.reduced}
      />
      <span className="hidden truncate @min-[35rem]/rewind:inline">{lane.branch.name}</span>
    </button>
  );
}

function LaneTasks(props: {
  lane: ResolvedBranch;
  axisSec: number;
  snap: PlaybackSample;
  inspector: InspectorTarget;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
  onInspect: (next: InspectorTarget) => void;
}) {
  const { lane, snap, inspector } = props;
  const tasks = lane.branch.tasks.filter(
    (t) => snap.mode !== "running" || lane.index !== snap.activeIndex || t.start <= snap.time,
  );
  return tasks.map((task, idx) => {
    const selected =
      inspector?.kind === "task" &&
      inspector.branchId === lane.branch.id &&
      inspector.taskId === task.id;
    return (
      <TaskBlock
        key={task.id}
        task={task}
        isFirstForked={idx === 0 && lane.parentIndex !== null}
        lane={lane}
        axisSec={props.axisSec}
        snap={snap}
        selected={selected}
        formatValue={props.formatValue}
        onSelect={() =>
          props.onInspect(
            selected ? null : { kind: "task", branchId: lane.branch.id, taskId: task.id },
          )
        }
      />
    );
  });
}

function LaneCheckpoints(props: {
  lane: ResolvedBranch;
  axisSec: number;
  snap: PlaybackSample;
  inspector: InspectorTarget;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
  onInspect: (next: InspectorTarget) => void;
}) {
  const { lane, snap, inspector } = props;
  return (lane.branch.checkpoints ?? []).map((cp) => {
    const selected =
      inspector?.kind === "checkpoint" &&
      inspector.branchId === lane.branch.id &&
      inspector.checkpointId === cp.id;
    return (
      <CheckpointNode
        key={cp.id}
        cp={cp}
        lane={lane}
        axisSec={props.axisSec}
        snap={snap}
        isTarget={
          snap.mode === "rewind" &&
          snap.targetCpId === cp.id &&
          lane.index === snap.targetBranchIndex
        }
        selected={selected}
        labels={props.labels}
        formatValue={props.formatValue}
        onSelect={() =>
          props.onInspect(
            selected ? null : { kind: "checkpoint", branchId: lane.branch.id, checkpointId: cp.id },
          )
        }
      />
    );
  });
}

function resolveLaneRender(
  lane: ResolvedBranch,
  snap: PlaybackSample,
  lineage: ReadonlySet<string>,
  axisSec: number,
) {
  const past = isPastLane(snap.mode, lane.index, snap.activeIndex);
  const showingThis =
    lane.index === snap.activeIndex && (snap.mode === "pause" || snap.mode === "rewind");
  const startPct = Math.min(72, (lane.startAt / axisSec) * 100);
  return {
    faded: lineage.size > 0 && !lineage.has(lane.branch.id),
    busy: snap.mode === "running" && lane.index === snap.activeIndex,
    showRes: Boolean(lane.branch.result) && (past || showingThis),
    leftExpr: lane.parentIndex !== null ? `calc(${startPct}% + ${FORK_ARM_PX}px)` : `${startPct}%`,
  };
}

interface LaneRowProps {
  lane: ResolvedBranch;
  rowIndex: number;
  agentId: string;
  axisSec: number;
  laneHeight: number;
  snap: PlaybackSample;
  lineage: ReadonlySet<string>;
  lockedId: string | null;
  inspector: InspectorTarget;
  reduced: boolean;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
  onHoverBranch: (id: string | null) => void;
  onToggleLock: (id: string) => void;
  onInspect: (next: InspectorTarget) => void;
  onKeyNav: (e: KeyboardEvent<HTMLButtonElement>, branchId: string) => void;
}

function LaneRow(props: LaneRowProps) {
  const { lane, snap, axisSec } = props;
  if (snap.mode !== "done" && lane.index > snap.activeIndex) return null;
  const view = resolveLaneRender(lane, snap, props.lineage, axisSec);
  return (
    <motion.div
      initial={props.reduced ? false : { opacity: 0 }}
      animate={{ opacity: view.faded ? 0.3 : 1 }}
      transition={props.reduced ? { duration: 0 } : { duration: 0.2 }}
      style={{ top: props.rowIndex * props.laneHeight, height: props.laneHeight }}
      className="absolute inset-x-0 z-[2]"
    >
      <AttemptButton
        {...props}
        leftExpr={view.leftExpr}
        busy={view.busy}
        locked={props.lockedId === lane.branch.id}
      />
      <LaneTasks {...props} />
      <LaneCheckpoints {...props} />
      {view.showRes && lane.branch.result && (
        <ResultPill
          result={lane.branch.result}
          leftPct={(lane.endAt / axisSec) * 100}
          delta={lane.siblingDelta}
          reduced={props.reduced}
          formatValue={props.formatValue}
        />
      )}
    </motion.div>
  );
}
type PlaybackMode = "running" | "pause" | "rewind" | "done";

interface SiblingDelta {
  deltaSec: number;
  deltaTokens: number;
}

interface ResolvedBranch {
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

interface TimelinePhase {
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

interface RunModel {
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

interface PlaybackSample {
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

function getLineageIds(lanes: readonly ResolvedBranch[], targetId: string | null): Set<string> {
  const set = new Set<string>();
  if (!targetId) return set;
  let current = lanes.find((lane) => lane.branch.id === targetId);
  while (current) {
    set.add(current.branch.id);
    current = current.parentIndex === null ? undefined : lanes[current.parentIndex];
  }
  return set;
}

function buildRunModel(branches: readonly RewindBranch[]): RunModel {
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
function isPastLane(mode: PlaybackMode, laneIndex: number, activeIndex: number) {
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

function TaskBlock(props: {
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

function CheckpointNode(props: {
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
const FORK_ARM_PX = 16;
const LANE_CENTER_Y = 38;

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

function PixelMark(props: {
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

function RunHeaderFrame({ title }: { title: ReactNode }) {
  return (
    <header data-slot="rewind-branches-header" className={rwbBar}>
      <History size={15} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      <span className="max-w-[70%] truncate text-[0.8125rem] leading-5 font-medium text-card-foreground group-data-[surface=classic]/rewind:font-semibold">
        {title}
      </span>
    </header>
  );
}

function RunHeader(props: {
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

function ForkLines(props: {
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

function Playhead(props: {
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
const DEFAULT_REWIND_BRANCHES_LABELS: RewindBranchesLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无运行分支记录",
  title: "分支回放",
  scrubAriaLabel: "回放时间轴",
  rewindingTo: (cpLabel) => `正在回退至 ${cpLabel}`,
  checkpointFallback: "检查点",
  branchRunning: (name) => `${name} 执行中`,
  passedAfterRewinds: (count) => `经 ${count} 次回退后通过`,
  endedWithRewinds: (count) => `已结束 · ${count} 次回退`,
  cycleSpeedAriaLabel: (speed) => `切换倍速，当前 ${speed}x`,
  prevRewindAriaLabel: "上一回退节点",
  nextRewindAriaLabel: "下一回退节点",
  pausePlayback: "暂停回放",
  playPlayback: "播放回放",
  discardedBadge: "已回退丢弃",
  closeDetail: "关闭详情",
  rerunFromCheckpoint: "从此检查点重新运行",
  checkpointPrefix: (label) => `检查点 · ${label}`,
  checkpointAriaLabel: (label, time) => `检查点 ${label}，${time}`,
  filesChanged: (count) => `${count} 个文件`,
  checkpointForked: "已触发分叉",
  checkpointUnused: "未触发回退",
  notStarted: "尚未开始",
  restoredTokens: (formatted) => `恢复 ${formatted}`,
  ownTokens: (formatted) => `新增 ${formatted}`,
  droppedTokens: (formatted) => `丢弃 ${formatted}`,
  rewindDropped: (formatted) => `回退丢弃 ${formatted}`,
  totalDropped: (formatted) => `累计丢弃 ${formatted}`,
  limitLabel: (formatted) => `${formatted} 上限`,
  contextWindowTitle: "上下文窗口",
  onlyWinning: "仅看生效路径",
  announcedRewind: (cpLabel) => `正在回退至 ${cpLabel}`,
  announcedDone: (count) => `运行已结束，共回退 ${count} 次`,
};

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

function samplePlayback(model: RunModel, clockSec: number): PlaybackSample {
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

function stepRewindClock(model: RunModel, currentClock: number, dir: -1 | 1): number {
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

function computeLiveContext(lane: ResolvedBranch, snap: PlaybackSample) {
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

function formatClock(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function formatTokens(tokens: number): string {
  const rounded = Math.round(tokens);
  if (rounded <= 0) return "–";
  if (rounded >= 1000) return `${Math.round(rounded / 1000)}k`;
  return String(rounded);
}

function defaultFormatRewindValue(value: number, unit: RewindFormatUnit): string {
  if (unit === "tokens") return formatTokens(value);
  if (unit === "cost") return `$${value.toFixed(2)}`;
  return formatClock(value);
}

function buildTicks(totalSec: number): number[] {
  const step = totalSec <= 20 ? 5 : totalSec <= 60 ? 10 : 15;
  const ticks: number[] = [];
  for (let t = 0; t <= totalSec; t += step) ticks.push(t);
  return ticks;
}

function getAnnouncement(
  mode: PlaybackMode,
  cpLabel: string | null,
  rewindCount: number,
  labels: RewindBranchesLabels = DEFAULT_REWIND_BRANCHES_LABELS,
) {
  if (mode === "rewind") return labels.announcedRewind(cpLabel ?? labels.checkpointFallback);
  if (mode === "done") return labels.announcedDone(rewindCount);
  return "";
}
function ContextBar({
  lane,
  limit,
  live,
}: {
  lane: ResolvedBranch;
  limit: number;
  live: ReturnType<typeof computeLiveContext>;
}) {
  if (!live.started) {
    return <span className="h-[5px] flex-1 overflow-hidden rounded-full bg-foreground/7" />;
  }
  const denom = Math.max(limit, lane.totalTokens, 1);
  return (
    <span className="flex h-[5px] flex-1 overflow-hidden rounded-full bg-foreground/7">
      {live.restored > 0 && (
        <span
          className={cn("h-full", TONE_SOFT[lane.tone])}
          style={{ width: `${(live.restored / denom) * 100}%` }}
        />
      )}
      {live.own > 0 && (
        <span
          className={cn("h-full", TONE_SOLID[lane.tone])}
          style={{ width: `${(live.own / denom) * 100}%` }}
        />
      )}
      {live.dropped > 0 && (
        <span
          className="h-full bg-input/50"
          style={{ width: `${(live.dropped / denom) * 100}%` }}
        />
      )}
    </span>
  );
}

function formatBreakdown(
  live: ReturnType<typeof computeLiveContext>,
  labels: RewindBranchesLabels,
  formatValue: (value: number, unit: RewindFormatUnit) => string,
  costUsd?: number,
) {
  if (!live.started) return labels.notStarted;
  const parts = [
    labels.restoredTokens(formatValue(live.restored, "tokens")),
    labels.ownTokens(formatValue(live.own, "tokens")),
  ];
  if (live.dropped > 0) parts.push(labels.droppedTokens(formatValue(live.dropped, "tokens")));
  if (costUsd !== undefined) parts.push(formatValue(costUsd, "cost"));
  return parts.join(" · ");
}

function ContextValue({
  started,
  over,
  total,
  formatValue,
}: {
  started: boolean;
  over: boolean;
  total: number;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
}) {
  return (
    <span
      aria-hidden={!started || undefined}
      className={cn(
        "min-w-8 text-end text-xs font-medium tabular-nums",
        !started ? "text-muted-foreground" : over ? "text-destructive" : "text-card-foreground",
      )}
    >
      {started ? formatValue(total, "tokens") : "–"}
    </span>
  );
}

interface ContextRowProps {
  lane: ResolvedBranch;
  agentId: string;
  limit: number;
  snap: PlaybackSample;
  faded: boolean;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
  onInspectRow: (text: string | null) => void;
  onToggleLock: (id: string) => void;
}

function ContextRow(props: ContextRowProps) {
  const { lane, snap } = props;
  const live = computeLiveContext(lane, snap);
  const breakdown = formatBreakdown(live, props.labels, props.formatValue, lane.branch.costUsd);
  const detail = live.started ? `${lane.branch.name}：${breakdown}` : null;
  return (
    <li
      className={cn(
        "transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none",
        props.faded && "opacity-40",
      )}
    >
      <button
        type="button"
        onClick={() => props.onToggleLock(lane.branch.id)}
        onMouseEnter={() => props.onInspectRow(detail)}
        onMouseLeave={() => props.onInspectRow(null)}
        onFocus={() => props.onInspectRow(detail)}
        onBlur={() => props.onInspectRow(null)}
        className="m-0 flex h-[22px] w-full cursor-pointer appearance-none items-center gap-2.5 rounded-sm border-0 bg-transparent px-0.5 text-start font-sans focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <PixelMark
          seedId={`${props.agentId}-${lane.branch.id}`}
          tone={lane.tone}
          gone={!live.started}
        />
        <span className="w-[4.75rem] shrink-0 truncate text-xs text-muted-foreground @min-[35rem]/rewind:w-[6.25rem]">
          {lane.branch.name}
        </span>
        <ContextBar lane={lane} limit={props.limit} live={live} />
        <ContextValue
          started={live.started}
          over={live.total > props.limit}
          total={live.total}
          formatValue={props.formatValue}
        />
        <span className="sr-only">，{breakdown}</span>
      </button>
    </li>
  );
}

function TrayMeta(props: {
  model: RunModel;
  limit: number;
  snap: PlaybackSample;
  hoverText: string | null;
  showCost: boolean;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
}) {
  const { model, snap, hoverText, labels, formatValue } = props;
  if (snap.mode === "rewind" && snap.droppedTokens > 0) {
    return (
      <span className="font-medium text-warning">
        {labels.rewindDropped(formatValue(snap.droppedTokens, "tokens"))}
      </span>
    );
  }
  if (hoverText) {
    return (
      <span className="hidden truncate text-[11px] text-card-foreground @min-[35rem]/rewind:inline">
        {hoverText}
      </span>
    );
  }
  const hasWaste = snap.mode === "done" && model.totalDroppedTokens > 0;
  return (
    <span className="flex flex-wrap items-center justify-end gap-2 text-muted-foreground">
      {hasWaste && (
        <span className="hidden text-[11px] @min-[35rem]/rewind:inline">
          {labels.totalDropped(formatValue(model.totalDroppedTokens, "tokens"))}
        </span>
      )}
      {props.showCost && model.totalCostUsd !== null && snap.mode === "done" && (
        <span className="hidden text-[11px] tabular-nums @min-[35rem]/rewind:inline">
          {formatValue(model.totalCostUsd, "cost")}
        </span>
      )}
      <span>{labels.limitLabel(formatValue(props.limit, "tokens"))}</span>
    </span>
  );
}

function TrayHeader(props: {
  canFilter: boolean;
  onlyWinning: boolean;
  onToggleWinning: () => void;
  model: RunModel;
  limit: number;
  snap: PlaybackSample;
  hoverText: string | null;
  showCost: boolean;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
}) {
  return (
    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs leading-4">
      <div className="flex items-center gap-2">
        <span className="font-medium text-card-foreground group-data-[surface=classic]/rewind:font-semibold">
          {props.labels.contextWindowTitle}
        </span>
        {props.canFilter && (
          <button
            type="button"
            aria-pressed={props.onlyWinning}
            onClick={props.onToggleWinning}
            className={cn(
              rwbChipBtn,
              "h-5 px-1.5 text-[10px]",
              props.onlyWinning && "bg-trail/14 text-trail-strong ring-1 ring-trail/35",
            )}
          >
            <Filter size={10} aria-hidden="true" />
            {props.labels.onlyWinning}
          </button>
        )}
      </div>
      <TrayMeta {...props} />
    </div>
  );
}

function ContextTray(props: {
  model: RunModel;
  visibleLanes: readonly ResolvedBranch[];
  agentId: string;
  limit: number;
  lineage: ReadonlySet<string>;
  snap: PlaybackSample;
  onlyWinning: boolean;
  showCost: boolean;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
  onToggleWinning: () => void;
  onToggleLock: (id: string) => void;
}) {
  const [hoverText, setHoverText] = useState<string | null>(null);
  return (
    <div data-slot="rewind-branches-tray" className={rwbTray}>
      <TrayHeader
        canFilter={props.model.lanes.length > props.model.winningIds.size}
        onlyWinning={props.onlyWinning}
        onToggleWinning={props.onToggleWinning}
        model={props.model}
        limit={props.limit}
        snap={props.snap}
        hoverText={hoverText}
        showCost={props.showCost}
        labels={props.labels}
        formatValue={props.formatValue}
      />
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {props.visibleLanes.map((lane) => (
          <ContextRow
            key={lane.branch.id}
            lane={lane}
            agentId={props.agentId}
            limit={props.limit}
            snap={props.snap}
            faded={props.lineage.size > 0 && !props.lineage.has(lane.branch.id)}
            labels={props.labels}
            formatValue={props.formatValue}
            onInspectRow={setHoverText}
            onToggleLock={props.onToggleLock}
          />
        ))}
      </ul>
    </div>
  );
}
function stripRewindProps<TSource>(raw: RewindBranchesProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    branches: _b,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _t,
    agentId: _ag,
    contextLimit: _c,
    speed: _s,
    defaultSpeed: _ds,
    onSpeedChange: _osc,
    speeds: _sp,
    onlyWinning: _ow,
    defaultOnlyWinning: _dow,
    onOnlyWinningChange: _oowc,
    lockedBranchId: _lbi,
    defaultLockedBranchId: _dlbi,
    onLockedBranchIdChange: _olbic,
    autoPlay: _a,
    showCost: _sc,
    formatValue: _fv,
    labels: _lb,
    onRewind: _or,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

interface RewindFrameProps {
  title: ReactNode;
  raw: RewindBranchesBaseProps;
  st: ReturnType<typeof useRewindState>;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
}

function RewindCard({ title, raw, st, labels, formatValue }: RewindFrameProps) {
  const agentId = raw.agentId ?? "agent";
  const { model, snap } = st;
  return (
    <div data-slot="rewind-branches-card" className={rwbCard}>
      <RunHeader
        title={title}
        mode={snap.mode}
        activeName={st.activeName}
        targetCpLabel={snap.targetCpLabel}
        rewindCount={model.rewindCount}
        finalOk={model.finalOk}
        displayTime={snap.time}
        totalSec={model.totalSec}
        speed={st.pb.speed}
        playing={st.pb.playing}
        labels={labels}
        formatValue={formatValue}
        onCycleSpeed={st.cycleSpeed}
        onStep={st.step}
        onTogglePlay={st.pb.togglePlay}
      />
      <TimelineCanvas st={st} agentId={agentId} labels={labels} formatValue={formatValue} />
      <DetailInspector
        lanes={model.lanes}
        target={st.inspector}
        reduced={st.reduced}
        labels={labels}
        formatValue={formatValue}
        onRewind={raw.onRewind}
        onClose={() => st.setInspector(null)}
      />
    </div>
  );
}

function RewindFrame(props: RewindFrameProps) {
  const { raw, st, labels, formatValue } = props;
  return (
    <div data-slot="rewind-branches-frame" className={rwbFrame}>
      <RewindCard {...props} />
      <ContextTray
        model={st.model}
        visibleLanes={st.visibleLanes}
        agentId={raw.agentId ?? "agent"}
        limit={raw.contextLimit ?? 200_000}
        lineage={st.lineage}
        snap={st.snap}
        onlyWinning={st.onlyWinning}
        showCost={raw.showCost ?? true}
        labels={labels}
        formatValue={formatValue}
        onToggleWinning={st.toggleWinning}
        onToggleLock={st.toggleLock}
      />
    </div>
  );
}

export function RewindBranches<TSource = RewindBranchesData>(raw: RewindBranchesProps<TSource>) {
  const adapted = useAdaptedData(raw);
  const branches = adapted ?? raw.branches ?? [];
  const status = resolveDataStatus(raw.status, branches.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_REWIND_BRANCHES_LABELS, ...raw.labels }),
    [raw.labels],
  );
  const formatValue = raw.formatValue ?? defaultFormatRewindValue;
  const title = raw.title ?? labels.title;
  const st = useRewindState(branches, raw);

  return (
    <div
      {...stripRewindProps(raw)}
      aria-busy={status === "loading" || undefined}
      data-slot="rewind-branches"
      data-surface={raw.surface ?? "clean"}
      data-status={status}
      className={cn(rwbRoot, raw.className)}
    >
      {status === "success" ? (
        <RewindFrame title={title} raw={raw} st={st} labels={labels} formatValue={formatValue} />
      ) : (
        <div data-slot="rewind-branches-frame" className={rwbFrame}>
          <div data-slot="rewind-branches-card" className={rwbCard}>
            <RunHeaderFrame title={title} />
            <DataState
              status={status}
              error={raw.error}
              onRetry={raw.onRetry}
              loadingState={raw.loadingState}
              emptyState={raw.emptyState}
              errorState={raw.errorState}
              labels={labels}
              skeletonRows={4}
              className="p-6"
            />
          </div>
        </div>
      )}
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {status === "success"
          ? getAnnouncement(st.snap.mode, st.snap.targetCpLabel, st.model.rewindCount, labels)
          : ""}
      </output>
    </div>
  );
}
