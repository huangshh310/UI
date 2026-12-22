import { cn } from "@matt-ui/utils";
import { AlertCircle, Bookmark, Check, FileCode2, GitBranch, RotateCcw, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ResolvedBranch, SiblingDelta } from "./rewind-branches.model.js";
import type {
  RewindBranchesLabels,
  RewindCheckpoint,
  RewindFormatUnit,
  RewindResult,
  RewindTask,
} from "./rewind-branches.types.js";
import { rwbChipBtn, rwbInspector } from "./rewind-branches.variants.js";

export type InspectorTarget =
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

export function DetailInspector(props: DetailInspectorProps) {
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

export function ResultPill({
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
