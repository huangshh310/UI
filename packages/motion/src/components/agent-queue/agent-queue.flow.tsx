import { cn } from "@matt-ui/utils";
import { ArrowUp, Check, RotateCw, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { JobKindTile } from "./agent-queue.art.js";
import {
  formatQueueDuration,
  jobProgress,
  jobRunMs,
  jobWaitMs,
  KIND_LABEL,
  PRIORITY_LABEL,
  type QueueSnapshot,
} from "./agent-queue.model.js";
import type { QueueJob, QueueWorker } from "./agent-queue.types.js";
import { KIND_BLOCK, KIND_FILL, queueStyles } from "./agent-queue.variants.js";

export interface FlowCallbacks {
  activeId: string | null;
  openId: string | null;
  now: number;
  rateLimited: boolean;
  registerBtn: (id: string, el: HTMLButtonElement | null) => void;
  onJobKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>, jobId: string) => void;
  onSelect: (job: QueueJob, el: HTMLButtonElement) => void;
}

function JobSrMeta({
  job,
  position,
  total,
  rateLimited,
}: {
  job: QueueJob;
  position?: number;
  total?: number;
  rateLimited: boolean;
}) {
  const parts = [KIND_LABEL[job.kind]];
  if (rateLimited && job.status === "running") parts.push("因限流已暂停");
  if (position !== undefined && total !== undefined) parts.push(`第 ${position} / ${total} 位`);
  if (job.priority && job.priority !== "normal")
    parts.push(`优先级${PRIORITY_LABEL[job.priority]}`);
  if (job.attempt && job.attempt > 1) parts.push(`第 ${job.attempt} 次重试`);
  return <span className="sr-only">（{parts.join("，")}）</span>;
}

function RunningJobPill({ job, cb }: { job: QueueJob; cb: FlowCallbacks }) {
  const reduced = useReducedMotion();
  const pct = Math.round(jobProgress(job, cb.now) * 100);
  const timeText = cb.rateLimited ? "已暂停" : formatQueueDuration(jobRunMs(job, cb.now));
  const fillClass = cb.rateLimited ? "bg-warning/15" : KIND_FILL[job.kind];
  const spring = reduced
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 420, damping: 34 };

  return (
    <motion.button
      ref={(el) => cb.registerBtn(job.id, el)}
      type="button"
      layoutId={reduced ? undefined : `queue-job-${job.id}`}
      transition={spring}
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
          "pointer-events-none absolute inset-y-0 left-0 transition-[width] duration-300",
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
      <JobSrMeta job={job} rateLimited={cb.rateLimited} />
    </motion.button>
  );
}

function QueuedJobPill({
  job,
  position,
  total,
  cb,
}: {
  job: QueueJob;
  position: number;
  total: number;
  cb: FlowCallbacks;
}) {
  const reduced = useReducedMotion();
  const isRetry = (job.attempt ?? 1) > 1;
  const isHigh = job.priority === "high";
  const spring = reduced
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 420, damping: 34 };

  return (
    <motion.button
      ref={(el) => cb.registerBtn(job.id, el)}
      type="button"
      layoutId={reduced ? undefined : `queue-job-${job.id}`}
      transition={spring}
      data-queue-job={job.id}
      tabIndex={cb.activeId === job.id ? 0 : -1}
      aria-expanded={cb.openId === job.id}
      onClick={(e) => cb.onSelect(job, e.currentTarget)}
      onKeyDown={(e) => cb.onJobKeyDown(e, job.id)}
      className={cn(
        queueStyles.jobPill,
        isHigh && "ring-warning/45",
        cb.openId === job.id && "ring-foreground/35",
      )}
    >
      <JobKindTile kind={job.kind} icon={job.icon} />
      <span className="min-w-0 flex-1 truncate font-medium text-foreground">{job.name}</span>
      {isHigh ? <ArrowUp className="size-3 shrink-0 text-warning" aria-hidden="true" /> : null}
      {isRetry ? <RotateCw className="size-3 shrink-0 text-warning" aria-hidden="true" /> : null}
      <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
        {formatQueueDuration(jobWaitMs(job, cb.now))}
      </span>
      <JobSrMeta job={job} position={position} total={total} rateLimited={false} />
    </motion.button>
  );
}

function BacklogGrid({
  jobs,
  offset,
  total,
  cb,
}: {
  jobs: readonly QueueJob[];
  offset: number;
  total: number;
  cb: FlowCallbacks;
}) {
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
          aria-label={`${job.name}（${KIND_LABEL[job.kind]}，第 ${offset + idx + 1} / ${total} 位）`}
          onClick={(e) => cb.onSelect(job, e.currentTarget)}
          onKeyDown={(e) => cb.onJobKeyDown(e, job.id)}
          className={cn(
            "size-3.5 cursor-pointer rounded-[3px] border-0 p-0 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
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
          {cb.rateLimited ? "已暂停" : "空闲"}
        </div>
      )}
    </div>
  );
}

function OutcomesColumn({ doneCount, failedCount }: { doneCount: number; failedCount: number }) {
  return (
    <div className="grid grid-cols-1 gap-2 @max-[600px]:grid-cols-2">
      <div className={queueStyles.statCard}>
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
          <span
            className="inline-flex size-4 items-center justify-center rounded bg-success/15 text-success"
            aria-hidden="true"
          >
            <Check className="size-3 stroke-[2.5]" />
          </span>
          <span>已完成</span>
        </div>
        <div className="mt-2.5 text-xl leading-none font-semibold tabular-nums text-foreground">
          {doneCount}
        </div>
      </div>
      <div className={queueStyles.statCard}>
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
          <span
            className="inline-flex size-4 items-center justify-center rounded bg-destructive/15 text-destructive"
            aria-hidden="true"
          >
            <X className="size-3 stroke-[2.5]" />
          </span>
          <span>失败</span>
        </div>
        <div className="mt-2.5 text-xl leading-none font-semibold tabular-nums text-destructive">
          {failedCount}
        </div>
      </div>
    </div>
  );
}

function WaitingColumn({ queued, cb }: { queued: readonly QueueJob[]; cb: FlowCallbacks }) {
  const head = queued.slice(0, 3);
  return (
    <div className="min-w-0">
      <div className={queueStyles.sectionTitle}>
        <span>排队</span>
        <span className="font-semibold tabular-nums text-foreground">{queued.length}</span>
      </div>
      <div className="mt-2 flex flex-col gap-1.5">
        {head.length === 0 ? (
          <div className="flex h-16 items-center justify-center rounded-xl bg-muted/35 text-xs text-muted-foreground ring-1 ring-border/50">
            当前无排队任务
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
    <div className="mt-4 grid grid-cols-[minmax(0,196px)_minmax(0,1fr)_104px] items-start gap-3 @max-[600px]:grid-cols-1">
      <WaitingColumn queued={snap.queued} cb={cb} />
      <div className="min-w-0">
        <div className={queueStyles.sectionTitle}>
          <span>工作槽</span>
          <span className="font-semibold tabular-nums text-foreground">
            {snap.runningOrdered.length}/{workers.length}
          </span>
        </div>
        <div className="mt-2 flex flex-col gap-1.5">
          {workers.map((w) => (
            <WorkerRow key={w.id} worker={w} job={snap.runningByWorker.get(w.id)} cb={cb} />
          ))}
        </div>
      </div>
      <OutcomesColumn doneCount={snap.doneCount} failedCount={snap.failedCount} />
    </div>
  );
}
