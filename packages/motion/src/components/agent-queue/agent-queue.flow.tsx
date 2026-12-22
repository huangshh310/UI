import { cn } from "@matt-ui/utils";
import { ArrowUp, RotateCw } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { JobKindTile, OutcomesColumn } from "./agent-queue.art.js";
import {
  formatQueueCount,
  formatQueueDuration,
  jobProgress,
  jobRunMs,
  jobWaitMs,
  queueKindLabel,
  queuePriorityLabel,
  type QueueSnapshot,
} from "./agent-queue.model.js";
import type { AgentQueueLabels, QueueJob, QueueWorker } from "./agent-queue.types.js";
import { KIND_BLOCK, KIND_FILL, queueStyles } from "./agent-queue.variants.js";

export interface FlowCallbacks {
  activeId: string | null;
  openId: string | null;
  now: number;
  rateLimited: boolean;
  labels: AgentQueueLabels;
  formatValue?: (value: number) => string;
  formatDuration?: (ms: number) => string;
  registerBtn: (id: string, el: HTMLButtonElement | null) => void;
  onJobKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>, jobId: string) => void;
  onSelect: (job: QueueJob, el: HTMLButtonElement) => void;
}

const pillSpring = (reduced: boolean | null) =>
  reduced ? { duration: 0 } : { type: "spring" as const, stiffness: 420, damping: 34 };

function JobSrMeta({
  job,
  position,
  total,
  rateLimited,
  labels,
}: {
  job: QueueJob;
  position?: number;
  total?: number;
  rateLimited: boolean;
  labels: AgentQueueLabels;
}) {
  const parts = [queueKindLabel(job.kind, labels)];
  if (rateLimited && job.status === "running") parts.push(labels.srRateLimited);
  if (position !== undefined && total !== undefined) parts.push(labels.srPosition(position, total));
  if (job.priority && job.priority !== "normal") {
    parts.push(labels.srPriority(queuePriorityLabel(job.priority, labels)));
  }
  if (job.attempt && job.attempt > 1) parts.push(labels.srRetryAttempt(job.attempt));
  return <span className="sr-only">（{parts.join("，")}）</span>;
}

function RunningJobPill({ job, cb }: { job: QueueJob; cb: FlowCallbacks }) {
  const reduced = useReducedMotion();
  const pct = Math.round(jobProgress(job, cb.now) * 100);
  const fmtDur = cb.formatDuration ?? formatQueueDuration;
  const timeText = cb.rateLimited ? cb.labels.workerPaused : fmtDur(jobRunMs(job, cb.now));
  const fillClass = cb.rateLimited ? "bg-warning/15" : KIND_FILL[job.kind];
  return (
    <motion.button
      ref={(el) => cb.registerBtn(job.id, el)}
      type="button"
      layoutId={reduced ? undefined : `queue-job-${job.id}`}
      transition={pillSpring(reduced)}
      data-queue-job={job.id}
      tabIndex={cb.activeId === job.id ? 0 : -1}
      aria-expanded={cb.openId === job.id}
      onClick={(e) => cb.onSelect(job, e.currentTarget)}
      onKeyDown={(e) => cb.onJobKeyDown(e, job.id)}
      className={cn(
        queueStyles.jobPill,
        cb.rateLimited && "ring-warning/40",
        cb.openId === job.id && "ring-foreground/35",
      )}
    >
      <span
        aria-hidden="true"
        style={{ width: `${pct}%` }}
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 transition-[width] duration-(--ui-duration-slow)",
          fillClass,
        )}
      />
      <span className="relative z-10 flex min-w-0 flex-1 items-center gap-2">
        <JobKindTile kind={job.kind} icon={job.icon} />
        <span className="truncate font-medium text-foreground">{job.name}</span>
      </span>
      <span
        className={cn(
          "relative z-10 shrink-0 text-[11px] tabular-nums",
          cb.rateLimited ? "font-medium text-warning" : "text-muted-foreground",
        )}
      >
        {timeText}
      </span>
      <JobSrMeta job={job} rateLimited={cb.rateLimited} labels={cb.labels} />
    </motion.button>
  );
}

function QueuedJobPill(p: { job: QueueJob; position: number; total: number; cb: FlowCallbacks }) {
  const { job, position, total, cb } = p;
  const reduced = useReducedMotion();
  const fmtDur = cb.formatDuration ?? formatQueueDuration;
  return (
    <motion.button
      ref={(el) => cb.registerBtn(job.id, el)}
      type="button"
      layoutId={reduced ? undefined : `queue-job-${job.id}`}
      transition={pillSpring(reduced)}
      data-queue-job={job.id}
      tabIndex={cb.activeId === job.id ? 0 : -1}
      aria-expanded={cb.openId === job.id}
      onClick={(e) => cb.onSelect(job, e.currentTarget)}
      onKeyDown={(e) => cb.onJobKeyDown(e, job.id)}
      className={cn(
        queueStyles.jobPill,
        job.priority === "high" && "ring-warning/45",
        cb.openId === job.id && "ring-foreground/35",
      )}
    >
      <JobKindTile kind={job.kind} icon={job.icon} />
      <span className="min-w-0 flex-1 truncate font-medium text-foreground">{job.name}</span>
      {job.priority === "high" ? (
        <ArrowUp className="size-3 shrink-0 text-warning" aria-hidden="true" />
      ) : null}
      {(job.attempt ?? 1) > 1 ? (
        <RotateCw className="size-3 shrink-0 text-warning" aria-hidden="true" />
      ) : null}
      <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
        {fmtDur(jobWaitMs(job, cb.now))}
      </span>
      <JobSrMeta
        job={job}
        position={position}
        total={total}
        rateLimited={false}
        labels={cb.labels}
      />
    </motion.button>
  );
}

function BacklogGrid(p: {
  jobs: readonly QueueJob[];
  offset: number;
  total: number;
  cb: FlowCallbacks;
}) {
  const { jobs, offset, total, cb } = p;
  if (jobs.length === 0) return null;
  return (
    <div className="mt-1.5 flex flex-wrap gap-1.5 rounded-xl bg-muted/40 p-2 ring-1 ring-border/50">
      {jobs.map((job, idx) => (
        <button
          key={job.id}
          ref={(el) => cb.registerBtn(job.id, el)}
          type="button"
          data-queue-job={job.id}
          tabIndex={cb.activeId === job.id ? 0 : -1}
          aria-expanded={cb.openId === job.id}
          aria-label={`${job.name}（${queueKindLabel(job.kind, cb.labels)}，${cb.labels.srPosition(offset + idx + 1, total)}）`}
          onClick={(e) => cb.onSelect(job, e.currentTarget)}
          onKeyDown={(e) => cb.onJobKeyDown(e, job.id)}
          className={cn(
            "size-3.5 cursor-pointer rounded-[3px] border-0 p-0 transition-colors outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
            KIND_BLOCK[job.kind],
          )}
        />
      ))}
    </div>
  );
}

function WorkerRow({
  worker,
  job,
  cb,
}: {
  worker: QueueWorker;
  job?: QueueJob;
  cb: FlowCallbacks;
}) {
  return (
    <div className={queueStyles.workerRail}>
      <div className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-card text-foreground shadow-2xs ring-1 ring-border/60 [&>svg]:size-3.5"
        >
          {worker.icon ?? (
            <span className="text-[10px] font-semibold">{worker.name.slice(0, 1)}</span>
          )}
        </span>
        <span className="truncate text-xs font-medium text-foreground @max-[600px]:hidden">
          {worker.name}
        </span>
      </div>
      {job ? (
        <RunningJobPill job={job} cb={cb} />
      ) : (
        <div className="flex h-8 items-center rounded-lg border border-dashed border-border/75 px-2.5 text-xs text-muted-foreground">
          {cb.rateLimited ? cb.labels.workerPaused : cb.labels.workerIdle}
        </div>
      )}
    </div>
  );
}

function WaitingColumn({ queued, cb }: { queued: readonly QueueJob[]; cb: FlowCallbacks }) {
  const head = queued.slice(0, 3);
  return (
    <div className="min-w-0">
      <div className={queueStyles.sectionTitle}>
        <span>{cb.labels.sectionQueued}</span>
        <span className="font-semibold tabular-nums text-foreground">
          {formatQueueCount(queued.length, cb.formatValue)}
        </span>
      </div>
      <div className="mt-2 flex flex-col gap-1.5">
        {head.length === 0 ? (
          <div className="flex h-16 items-center justify-center rounded-xl bg-muted/35 text-xs text-muted-foreground ring-1 ring-border/50">
            {cb.labels.queuedEmpty}
          </div>
        ) : (
          head.map((job, idx) => (
            <QueuedJobPill
              key={job.id}
              job={job}
              position={idx + 1}
              total={queued.length}
              cb={cb}
            />
          ))
        )}
        <BacklogGrid jobs={queued.slice(3, 31)} offset={3} total={queued.length} cb={cb} />
      </div>
    </div>
  );
}

export function QueueFlow({
  snap,
  workers,
  cb,
}: {
  snap: QueueSnapshot;
  workers: readonly QueueWorker[];
  cb: FlowCallbacks;
}) {
  return (
    <div
      data-slot="agent-queue-flow"
      className="mt-4 grid grid-cols-[minmax(0,196px)_minmax(0,1fr)_104px] items-start gap-3 @max-[600px]:grid-cols-1"
    >
      <WaitingColumn queued={snap.queued} cb={cb} />
      <div className="min-w-0">
        <div className={queueStyles.sectionTitle}>
          <span>{cb.labels.sectionWorkers}</span>
          <span className="font-semibold tabular-nums text-foreground">
            {formatQueueCount(snap.runningOrdered.length, cb.formatValue)}/
            {formatQueueCount(workers.length, cb.formatValue)}
          </span>
        </div>
        <div className="mt-2 flex flex-col gap-1.5">
          {workers.map((w) => (
            <WorkerRow key={w.id} worker={w} job={snap.runningByWorker.get(w.id)} cb={cb} />
          ))}
        </div>
      </div>
      <OutcomesColumn
        doneCount={snap.doneCount}
        failedCount={snap.failedCount}
        labels={cb.labels}
        formatValue={cb.formatValue}
      />
    </div>
  );
}
