import { cn } from "@matt-ui/utils";
import { ArrowUpToLine, X } from "lucide-react";
import { useEffect, useId, useRef, type RefObject } from "react";
import { JobKindTile } from "./agent-queue.art.js";
import {
  formatQueueDuration,
  jobRunMs,
  jobWaitMs,
  queueKindLabel,
  queuePriorityLabel,
  queueStatusLabel,
} from "./agent-queue.model.js";
import type { AgentQueueLabels, QueueJob, QueueWorker } from "./agent-queue.types.js";
import { queueStyles } from "./agent-queue.variants.js";

export interface QueueAnchor {
  x: number;
  y: number;
  above: boolean;
}

function useQueueDialogDismiss(
  dialogRef: RefObject<HTMLDialogElement | null>,
  triggerRef: RefObject<HTMLElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onClose();
      triggerRef.current?.focus();
    };
    const onDown = (event: PointerEvent) => {
      const t = event.target as Node | null;
      if (!t || dialogRef.current?.contains(t) || triggerRef.current?.contains(t)) return;
      onClose();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [dialogRef, triggerRef, onClose]);
}

function StatCell({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] font-medium tracking-wider uppercase text-muted-foreground">
        {label}
      </div>
      <div className="mt-0.5 truncate text-xs font-semibold tabular-nums text-foreground">
        {value}
      </div>
    </div>
  );
}

function DetailStatsGrid({
  job,
  workerName,
  now,
  labels,
  formatDuration,
}: {
  job: QueueJob;
  workerName?: string;
  now: number;
  labels: AgentQueueLabels;
  formatDuration?: (ms: number) => string;
}) {
  const attempt = job.attempt ?? 1;
  const fmtDur = formatDuration ?? formatQueueDuration;
  return (
    <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-xl bg-muted/55 p-3">
      <StatCell label={labels.detailWaited} value={fmtDur(jobWaitMs(job, now))} />
      {job.startedAt !== undefined ? (
        <StatCell label={labels.detailRan} value={fmtDur(jobRunMs(job, now))} />
      ) : null}
      {workerName ? <StatCell label={labels.detailWorker} value={workerName} /> : null}
      <StatCell
        label={labels.detailPriority}
        value={queuePriorityLabel(job.priority ?? "normal", labels)}
      />
      {job.maxAttempts || attempt > 1 ? (
        <StatCell
          label={labels.detailAttempts}
          value={labels.detailAttemptValue(attempt, job.maxAttempts)}
        />
      ) : null}
    </div>
  );
}

function DialogHeader({
  job,
  titleId,
  labels,
  onClose,
}: {
  job: QueueJob;
  titleId: string;
  labels: AgentQueueLabels;
  onClose: () => void;
}) {
  const kindText = queueKindLabel(job.kind, labels);
  const subtitle = job.detail ? `${kindText} · ${job.detail}` : kindText;
  const badgeTone =
    job.status === "failed"
      ? "bg-destructive/15 text-destructive"
      : "bg-(--q-blue)/12 text-(--q-blue)";
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5">
        <JobKindTile kind={job.kind} icon={job.icon} />
      </span>
      <div className="min-w-0 flex-1">
        <h3 id={titleId} className="m-0 truncate text-[13px] font-semibold text-foreground">
          {job.name}
        </h3>
        <div className="mt-0.5 truncate text-[11px] text-muted-foreground">{subtitle}</div>
      </div>
      <span className={cn("shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium", badgeTone)}>
        {queueStatusLabel(job.status, labels)}
      </span>
      <button
        type="button"
        aria-label={labels.detailClose}
        onClick={onClose}
        className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

function DialogActions({
  job,
  labels,
  onPromote,
  onCancel,
}: {
  job: QueueJob;
  labels: AgentQueueLabels;
  onPromote?: (job: QueueJob) => void;
  onCancel?: (job: QueueJob) => void;
}) {
  const canPromote = job.status === "queued" && Boolean(onPromote);
  const canCancel = (job.status === "queued" || job.status === "running") && Boolean(onCancel);
  if (!canPromote && !canCancel) return null;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      {canPromote ? (
        <button
          type="button"
          onClick={() => onPromote?.(job)}
          className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-muted px-2.5 text-xs font-medium text-foreground transition-colors outline-none hover:bg-muted/80 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowUpToLine className="size-3" aria-hidden="true" />
          <span>{labels.actionPromote}</span>
        </button>
      ) : null}
      {canCancel ? (
        <button
          type="button"
          onClick={() => onCancel?.(job)}
          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border-0 bg-destructive/12 px-2.5 text-xs font-medium text-destructive transition-colors outline-none hover:bg-destructive/20 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <X className="size-3" aria-hidden="true" />
          <span>{labels.actionCancel}</span>
        </button>
      ) : null}
    </div>
  );
}

interface QueueJobDialogProps {
  job: QueueJob | null;
  workers: readonly QueueWorker[];
  now: number;
  labels: AgentQueueLabels;
  formatDuration?: (ms: number) => string;
  anchor: QueueAnchor;
  triggerRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  onPromote?: (job: QueueJob) => void;
  onCancel?: (job: QueueJob) => void;
}

export function QueueJobDialog(p: QueueJobDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useQueueDialogDismiss(dialogRef, p.triggerRef, p.onClose);
  if (!p.job) return null;
  const workerName = p.job.worker ? p.workers.find((w) => w.id === p.job!.worker)?.name : undefined;

  return (
    <dialog
      ref={dialogRef}
      open
      data-slot="agent-queue-dialog"
      aria-labelledby={titleId}
      style={{
        left: p.anchor.x,
        top: p.anchor.y,
        transform: p.anchor.above ? "translateY(-100%)" : undefined,
      }}
      className={queueStyles.dialog}
    >
      <DialogHeader
        job={p.job}
        titleId={titleId}
        labels={p.labels}
        onClose={() => {
          p.onClose();
          p.triggerRef.current?.focus();
        }}
      />
      <DetailStatsGrid
        job={p.job}
        workerName={workerName}
        now={p.now}
        labels={p.labels}
        formatDuration={p.formatDuration}
      />
      {p.job.error ? (
        <p className="m-0 mt-2.5 rounded-lg bg-destructive/10 px-2.5 py-2 text-xs text-destructive">
          {p.job.error}
        </p>
      ) : null}
      <DialogActions job={p.job} labels={p.labels} onPromote={p.onPromote} onCancel={p.onCancel} />
    </dialog>
  );
}
