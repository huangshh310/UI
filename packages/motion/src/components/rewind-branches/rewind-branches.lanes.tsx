import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import type { KeyboardEvent } from "react";
import { ResultPill, type InspectorTarget } from "./rewind-branches.inspector.js";
import type { PlaybackSample, ResolvedBranch } from "./rewind-branches.model.js";
import { CheckpointNode, isPastLane, TaskBlock } from "./rewind-branches.nodes.js";
import { FORK_ARM_PX, PixelMark } from "./rewind-branches.parts.js";
import type { RewindBranchesLabels, RewindFormatUnit } from "./rewind-branches.types.js";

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

export interface LaneRowProps {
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

export function LaneRow(props: LaneRowProps) {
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
