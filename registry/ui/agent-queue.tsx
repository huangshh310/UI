// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import {
  ArrowUp,
  ArrowUpToLine,
  Bot,
  Check,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCw,
  Sparkles,
  User,
  Wrench,
  X,
} from "lucide-react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const queueStyles = {
  shell:
    "@container relative box-border w-full rounded-2xl bg-card p-5 font-sans text-card-foreground shadow-sm ring-1 ring-border/75 [--q-blue:oklch(from_var(--ui-info,var(--primary))_l_c_248)] [--q-violet:oklch(from_var(--ui-info,var(--primary))_l_c_288)] [--q-teal:oklch(from_var(--ui-info,var(--primary))_l_c_176)] @max-[440px]:p-4 [&_*]:box-border",
  header: "flex flex-wrap items-center justify-between gap-2.5",
  controls: "flex items-center gap-2 @max-[440px]:w-full @max-[440px]:justify-between",
  controlBtn:
    "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-2xs ring-1 ring-border/80 transition-colors outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40",
  stepper: "inline-flex h-8 items-center rounded-lg bg-card shadow-2xs ring-1 ring-border/80",
  stepBtn:
    "inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent p-0 text-muted-foreground transition-colors outline-none hover:bg-muted/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-35",
  metrics: "mt-4 grid grid-cols-4 gap-3 border-b border-border/60 pb-4 @max-[560px]:grid-cols-2",
  metricLabel: "text-[10.5px] font-medium tracking-wider uppercase text-muted-foreground",
  metricValue: "mt-1 text-lg leading-none font-semibold tabular-nums text-foreground",
  sectionTitle:
    "flex items-center gap-1.5 text-[11px] font-medium tracking-wider uppercase text-muted-foreground",
  jobPill:
    "relative flex h-8 w-full min-w-0 cursor-pointer items-center gap-2 overflow-hidden rounded-lg border-0 bg-card px-2.5 text-left text-xs shadow-2xs ring-1 ring-border/75 transition-[box-shadow,background-color] outline-none hover:ring-border focus-visible:ring-2 focus-visible:ring-ring",
  workerRail:
    "grid grid-cols-[118px_minmax(0,1fr)] items-center gap-2.5 rounded-xl bg-muted/45 p-1.5 pl-2.5 ring-1 ring-border/55 @max-[600px]:grid-cols-[28px_minmax(0,1fr)] @max-[600px]:pl-1.5",
  statCard: "flex flex-col justify-between rounded-xl bg-muted/45 p-3 ring-1 ring-border/55",
  dialog:
    "absolute z-30 m-0 w-[276px] max-w-[calc(100%-16px)] rounded-2xl border-0 bg-popover p-4 text-left text-xs text-popover-foreground shadow-2xl ring-1 ring-border outline-none",
} as const;

export const KIND_TILE: Record<QueueJobKind, string> = {
  llm: "bg-(--q-violet)/14 text-(--q-violet)",
  tool: "bg-(--q-teal)/14 text-(--q-teal)",
  agent: "bg-muted text-foreground",
  human: "bg-(--q-blue)/14 text-(--q-blue)",
};

export const KIND_FILL: Record<QueueJobKind, string> = {
  llm: "bg-(--q-violet)/12",
  tool: "bg-(--q-teal)/12",
  agent: "bg-foreground/8",
  human: "bg-(--q-blue)/12",
};

export const KIND_BLOCK: Record<QueueJobKind, string> = {
  llm: "bg-(--q-violet)/28 hover:bg-(--q-violet)/50 ring-1 ring-(--q-violet)/30",
  tool: "bg-(--q-teal)/28 hover:bg-(--q-teal)/50 ring-1 ring-(--q-teal)/30",
  agent: "bg-foreground/18 hover:bg-foreground/35 ring-1 ring-border",
  human: "bg-(--q-blue)/28 hover:bg-(--q-blue)/50 ring-1 ring-(--q-blue)/30",
};
export type QueueJobKind = "llm" | "tool" | "agent" | "human";
export type QueueJobStatus = "queued" | "running" | "done" | "failed";
export type QueueJobPriority = "high" | "normal" | "low";

export interface QueueJob {
  id: string;
  name: string;
  kind: QueueJobKind;
  status: QueueJobStatus;
  enqueuedAt: number;
  priority?: QueueJobPriority;
  startedAt?: number;
  endedAt?: number;
  worker?: string;
  progress?: number;
  estimate?: number;
  attempt?: number;
  maxAttempts?: number;
  detail?: string;
  icon?: ReactNode;
  error?: string;
}

export interface QueueWorker {
  id: string;
  name: string;
  detail?: string;
  icon?: ReactNode;
}

export interface QueueRateLimit {
  from: number;
  until: number;
  label?: string;
}

export interface QueueTotals {
  done?: number;
  failed?: number;
}

export interface AgentQueueProps extends Omit<ComponentProps<"section">, "title"> {
  jobs: readonly QueueJob[];
  workers: readonly QueueWorker[];
  now?: number;
  rateLimits?: readonly QueueRateLimit[];
  paused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  onConcurrencyChange?: (workers: number) => void;
  minConcurrency?: number;
  maxConcurrency?: number;
  backpressure?: number;
  window?: number;
  totals?: QueueTotals;
  openId?: string | null;
  defaultOpenId?: string | null;
  onOpenChange?: (id: string | null, job?: QueueJob) => void;
  onPromote?: (job: QueueJob) => void;
  onCancel?: (job: QueueJob) => void;
  title?: string;
  name?: string;
}
function QueueBarsIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4 shrink-0 text-(--q-blue)"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="2" y="3" width="12" height="2" rx="1" fill="currentColor" />
      <rect x="2" y="7" width="9" height="2" rx="1" fill="currentColor" opacity="0.72" />
      <rect x="2" y="11" width="6" height="2" rx="1" fill="currentColor" opacity="0.45" />
    </svg>
  );
}

function DefaultKindGlyph({ kind }: { kind: QueueJobKind }) {
  if (kind === "llm") return <Sparkles className="size-3" />;
  if (kind === "tool") return <Wrench className="size-3" />;
  if (kind === "human") return <User className="size-3" />;
  return <Bot className="size-3" />;
}

function JobKindTile({ kind, icon }: { kind: QueueJobKind; icon?: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-5 shrink-0 items-center justify-center rounded-md [&>svg]:size-3",
        KIND_TILE[kind],
      )}
    >
      {icon ?? <DefaultKindGlyph kind={kind} />}
    </span>
  );
}
const W = 620;
const H = 104;
const PAD_L = 26;
const PAD_R = 8;
const PAD_T = 8;
const PAD_B = 10;

function buildPaths(series: readonly DepthPoint[], maxY: number) {
  const usableW = W - PAD_L - PAD_R;
  const usableH = H - PAD_T - PAD_B;
  const pts = series.map((pt, idx) => {
    const x = PAD_L + (idx / Math.max(1, series.length - 1)) * usableW;
    const y = PAD_T + usableH - (pt.depth / maxY) * usableH;
    return [x, y] as const;
  });
  const line = pts
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
  const last = pts[pts.length - 1] ?? [PAD_L, H - PAD_B];
  const area = `${line} L${last[0].toFixed(1)} ${H - PAD_B} L${PAD_L} ${H - PAD_B} Z`;
  return { line, area, last };
}

function buildRateBands(
  rateLimits: readonly QueueRateLimit[] | undefined,
  start: number,
  windowMs: number,
) {
  if (!rateLimits || rateLimits.length === 0) return [];
  const usableW = W - PAD_L - PAD_R;
  const bands: { key: string; x: number; width: number }[] = [];
  for (const r of rateLimits) {
    const from = Math.max(start, r.from);
    const until = Math.min(start + windowMs, r.until);
    if (until <= from) continue;
    bands.push({
      key: `${r.from}-${r.until}`,
      x: PAD_L + ((from - start) / windowMs) * usableW,
      width: ((until - from) / windowMs) * usableW,
    });
  }
  return bands;
}

function DepthAxes({ maxY, innerH, bpY }: { maxY: number; innerH: number; bpY: number | null }) {
  return (
    <>
      {bpY !== null ? (
        <line
          x1={PAD_L}
          y1={bpY}
          x2={W - PAD_R}
          y2={bpY}
          stroke="var(--ui-muted-foreground)"
          strokeOpacity="0.45"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      ) : null}
      <line
        x1={PAD_L}
        y1={H - PAD_B}
        x2={W - PAD_R}
        y2={H - PAD_B}
        stroke="var(--ui-border)"
        strokeWidth="1"
      />
      <text x="0" y={PAD_T + 4} fontSize="10" fill="var(--ui-muted-foreground)">
        {maxY}
      </text>
      <text x="0" y={PAD_T + innerH / 2 + 4} fontSize="10" fill="var(--ui-muted-foreground)">
        {Math.round(maxY / 2)}
      </text>
      <text x="0" y={H - PAD_B} fontSize="10" fill="var(--ui-muted-foreground)">
        0
      </text>
    </>
  );
}

interface DepthSvgProps {
  gradId: string;
  summary: string;
  maxY: number;
  bands: { key: string; x: number; width: number }[];
  bpY: number | null;
  area: string;
  line: string;
  last: readonly [number, number];
}

function DepthSvg(s: DepthSvgProps) {
  const innerH = H - PAD_T - PAD_B;
  return (
    <svg
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="img"
      aria-label={s.summary}
      viewBox={`0 0 ${W} ${H}`}
      className="block h-auto w-full overflow-visible"
    >
      <defs>
        <linearGradient id={s.gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--q-violet)" stopOpacity="0.22" />
          <stop offset="100%" stopColor="var(--q-violet)" stopOpacity="0.01" />
        </linearGradient>
      </defs>
      {s.bands.map((b) => (
        <rect
          key={b.key}
          x={b.x}
          y={PAD_T}
          width={b.width}
          height={innerH}
          fill="var(--ui-warning)"
          opacity="0.11"
          rx="3"
        />
      ))}
      <DepthAxes maxY={s.maxY} innerH={innerH} bpY={s.bpY} />
      <path d={s.area} fill={`url(#${s.gradId})`} />
      <path
        d={s.line}
        fill="none"
        stroke="var(--q-violet)"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={s.last[0]} cy={s.last[1]} r="3.2" fill="var(--q-violet)" />
    </svg>
  );
}

function QueueDepthChart(p: {
  series: readonly DepthPoint[];
  peak: number;
  avg: number;
  waiting: number;
  now: number;
  windowMs: number;
  backpressure?: number;
  rateLimits?: readonly QueueRateLimit[];
}) {
  const gradId = useId();
  const maxY = Math.ceil(Math.max(4, p.peak, p.backpressure ?? 0) / 4) * 4;
  const { line, area, last } = buildPaths(p.series, maxY);
  const bands = buildRateBands(p.rateLimits, p.now - p.windowMs, p.windowMs);
  const bpY =
    p.backpressure !== undefined
      ? PAD_T + (H - PAD_T - PAD_B) * (1 - Math.min(1, p.backpressure / maxY))
      : null;
  const summary = `队列深度：当前等待 ${p.waiting} 项，峰值 ${p.peak} 项，均值 ${p.avg} 项${bands.length > 0 ? `，包含 ${bands.length} 段限流窗口` : ""}`;
  return (
    <div className="mt-5 border-t border-border/60 pt-4">
      <div className={queueStyles.sectionTitle}>队列深度</div>
      <div className="mt-2">
        <DepthSvg
          gradId={gradId}
          summary={summary}
          maxY={maxY}
          bands={bands}
          bpY={bpY}
          area={area}
          line={line}
          last={last}
        />
        <div
          className="mt-1 flex justify-between pl-6 text-[11px] tabular-nums text-muted-foreground"
          aria-hidden="true"
        >
          <span>{Math.round(p.windowMs / 1000)}s 前</span>
          <span>现在</span>
        </div>
      </div>
    </div>
  );
}
interface QueueAnchor {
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
}: {
  job: QueueJob;
  workerName?: string;
  now: number;
}) {
  const attempt = job.attempt ?? 1;
  return (
    <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-xl bg-muted/55 p-3">
      <StatCell label="已等待" value={formatQueueDuration(jobWaitMs(job, now))} />
      {job.startedAt !== undefined ? (
        <StatCell label="已运行" value={formatQueueDuration(jobRunMs(job, now))} />
      ) : null}
      {workerName ? <StatCell label="工作槽" value={workerName} /> : null}
      <StatCell label="优先级" value={PRIORITY_LABEL[job.priority ?? "normal"]} />
      {job.maxAttempts || attempt > 1 ? (
        <StatCell
          label="尝试次数"
          value={job.maxAttempts ? `第 ${attempt} / ${job.maxAttempts} 次` : `第 ${attempt} 次`}
        />
      ) : null}
    </div>
  );
}

function DialogHeader({
  job,
  titleId,
  onClose,
}: {
  job: QueueJob;
  titleId: string;
  onClose: () => void;
}) {
  const subtitle = job.detail ? `${KIND_LABEL[job.kind]} · ${job.detail}` : KIND_LABEL[job.kind];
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
        {STATUS_LABEL[job.status]}
      </span>
      <button
        type="button"
        aria-label="关闭任务详情"
        onClick={onClose}
        className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

function DialogActions({
  job,
  onPromote,
  onCancel,
}: {
  job: QueueJob;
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
          className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-muted px-2.5 text-xs font-medium text-foreground transition-colors outline-none hover:bg-muted/80 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowUpToLine className="size-3" aria-hidden="true" />
          <span>移至队首</span>
        </button>
      ) : null}
      {canCancel ? (
        <button
          type="button"
          onClick={() => onCancel?.(job)}
          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border-0 bg-destructive/12 px-2.5 text-xs font-medium text-destructive transition-colors outline-none hover:bg-destructive/20 focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-3" aria-hidden="true" />
          <span>取消任务</span>
        </button>
      ) : null}
    </div>
  );
}

function QueueJobDialog(p: {
  job: QueueJob | null;
  workers: readonly QueueWorker[];
  now: number;
  anchor: QueueAnchor;
  triggerRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  onPromote?: (job: QueueJob) => void;
  onCancel?: (job: QueueJob) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useQueueDialogDismiss(dialogRef, p.triggerRef, p.onClose);
  if (!p.job) return null;
  const workerName = p.job.worker ? p.workers.find((w) => w.id === p.job!.worker)?.name : undefined;

  return (
    <dialog
      ref={dialogRef}
      open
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
        onClose={() => {
          p.onClose();
          p.triggerRef.current?.focus();
        }}
      />
      <DetailStatsGrid job={p.job} workerName={workerName} now={p.now} />
      {p.job.error ? (
        <p className="m-0 mt-2.5 rounded-lg bg-destructive/10 px-2.5 py-2 text-xs text-destructive">
          {p.job.error}
        </p>
      ) : null}
      <DialogActions job={p.job} onPromote={p.onPromote} onCancel={p.onCancel} />
    </dialog>
  );
}
interface FlowCallbacks {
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

function QueueFlow({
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
function StatusBadge({
  paused,
  rateLimit,
  now,
}: {
  paused: boolean;
  rateLimit: QueueRateLimit | null;
  now: number;
}) {
  if (rateLimit) {
    const left = Math.max(1, Math.ceil((rateLimit.until - now) / 1000));
    return (
      <span className="inline-flex h-6 items-center gap-1.5 rounded-md bg-warning/15 px-2 text-xs font-medium tabular-nums text-warning">
        <span className="size-1.5 rounded-full bg-warning" aria-hidden="true" />
        <span>
          {rateLimit.label ?? "触发限流"} · {left}s
        </span>
      </span>
    );
  }
  if (paused) {
    return (
      <span className="inline-flex h-6 items-center gap-1.5 rounded-md bg-muted px-2 text-xs font-medium text-muted-foreground">
        <span className="size-1.5 rounded-full bg-muted-foreground" aria-hidden="true" />
        <span>已暂停</span>
      </span>
    );
  }
  return (
    <span className="inline-flex h-6 items-center gap-1.5 rounded-md bg-(--q-blue)/12 px-2 text-xs font-medium text-(--q-blue)">
      <span className="size-1.5 rounded-full bg-(--q-blue)" aria-hidden="true" />
      <span>实时</span>
    </span>
  );
}

function ConcurrencyStepper({
  count,
  min,
  max,
  onChange,
}: {
  count: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className={queueStyles.stepper}>
      <button
        type="button"
        aria-label="减少一个工作槽"
        disabled={count <= min}
        onClick={() => onChange(Math.max(min, count - 1))}
        className={queueStyles.stepBtn}
      >
        <Minus className="size-3.5" aria-hidden="true" />
      </button>
      <span
        aria-live="polite"
        className="min-w-6 text-center text-xs font-semibold tabular-nums text-foreground"
      >
        {count}
      </span>
      <button
        type="button"
        aria-label="增加一个工作槽"
        disabled={count >= max}
        onClick={() => onChange(Math.min(max, count + 1))}
        className={queueStyles.stepBtn}
      >
        <Plus className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

interface HeaderProps {
  title: string;
  name?: string;
  paused: boolean;
  rateLimit: QueueRateLimit | null;
  now: number;
  workerCount: number;
  minConcurrency: number;
  maxConcurrency: number;
  onPausedChange?: (paused: boolean) => void;
  onConcurrencyChange?: (workers: number) => void;
}

function QueueControls(p: HeaderProps) {
  if (!p.onPausedChange && !p.onConcurrencyChange) return null;
  return (
    <div className={queueStyles.controls}>
      {p.onPausedChange ? (
        <button
          type="button"
          aria-pressed={p.paused}
          aria-label={p.paused ? "继续队列" : "暂停队列"}
          onClick={() => p.onPausedChange?.(!p.paused)}
          className={queueStyles.controlBtn}
        >
          {p.paused ? (
            <Play className="size-3 fill-current" aria-hidden="true" />
          ) : (
            <Pause className="size-3" aria-hidden="true" />
          )}
          <span>{p.paused ? "继续" : "暂停"}</span>
        </button>
      ) : null}
      {p.onConcurrencyChange ? (
        <ConcurrencyStepper
          count={p.workerCount}
          min={p.minConcurrency}
          max={p.maxConcurrency}
          onChange={p.onConcurrencyChange}
        />
      ) : null}
    </div>
  );
}

function QueueHeader(p: HeaderProps) {
  return (
    <header className={queueStyles.header}>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <QueueBarsIcon />
        <h2 className="m-0 text-sm font-semibold text-foreground">{p.title}</h2>
        {p.name ? <span className="truncate text-xs text-muted-foreground">{p.name}</span> : null}
        <StatusBadge paused={p.paused} rateLimit={p.rateLimit} now={p.now} />
      </div>
      <QueueControls {...p} />
    </header>
  );
}

function QueueMetrics({ snap, workerCount }: { snap: QueueSnapshot; workerCount: number }) {
  return (
    <div className={queueStyles.metrics}>
      <div>
        <div className={queueStyles.metricLabel}>等待中</div>
        <div className={cn(queueStyles.metricValue, snap.overBackpressure && "text-warning")}>
          {snap.queued.length}
        </div>
      </div>
      <div>
        <div className={queueStyles.metricLabel}>运行中</div>
        <div className={queueStyles.metricValue}>
          {snap.runningOrdered.length}
          <span className="text-sm font-normal text-muted-foreground">/{workerCount}</span>
        </div>
      </div>
      <div>
        <div className={queueStyles.metricLabel}>吞吐量</div>
        <div className={queueStyles.metricValue}>
          {snap.throughputPerMin}
          <span className="text-xs font-normal text-muted-foreground">/分钟</span>
        </div>
      </div>
      <div>
        <div className={queueStyles.metricLabel}>等待 P95</div>
        <div className={queueStyles.metricValue}>{formatQueueDuration(snap.waitP95Ms)}</div>
      </div>
    </div>
  );
}
const KIND_LABEL: Record<QueueJobKind, string> = {
  llm: "模型调用",
  tool: "工具调用",
  agent: "子智能体",
  human: "人工审核",
};

const STATUS_LABEL: Record<QueueJobStatus, string> = {
  queued: "排队中",
  running: "运行中",
  done: "已完成",
  failed: "失败",
};

const PRIORITY_LABEL: Record<QueueJobPriority, string> = {
  high: "高",
  normal: "普通",
  low: "低",
};

const PRIORITY_RANK: Record<QueueJobPriority, number> = { high: 0, normal: 1, low: 2 };

interface DepthPoint {
  t: number;
  depth: number;
}

interface QueueSnapshot {
  queued: QueueJob[];
  runningByWorker: Map<string, QueueJob>;
  runningOrdered: QueueJob[];
  navOrder: QueueJob[];
  doneCount: number;
  failedCount: number;
  throughputPerMin: number;
  waitP95Ms: number;
  activeRateLimit: QueueRateLimit | null;
  overBackpressure: boolean;
  depthSeries: DepthPoint[];
  depthPeak: number;
  depthAvg: number;
}

function sortedJobs(items: readonly QueueJob[], compare: (a: QueueJob, b: QueueJob) => number) {
  const out = [...items];
  for (let i = 1; i < out.length; i += 1) {
    const cur = out[i]!;
    let j = i - 1;
    while (j >= 0 && compare(out[j]!, cur) > 0) {
      out[j + 1] = out[j]!;
      j -= 1;
    }
    out[j + 1] = cur;
  }
  return out;
}

function formatQueueDuration(ms: number): string {
  const clamped = Math.max(0, ms);
  const sec = clamped / 1000;
  if (sec < 10) return `${sec.toFixed(1)}s`;
  if (sec < 60) return `${Math.round(sec)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return s === 0 ? `${m}m` : `${m}m ${s}s`;
}

function jobWaitMs(job: QueueJob, now: number): number {
  const end = job.startedAt ?? now;
  return Math.max(0, end - job.enqueuedAt);
}

function jobRunMs(job: QueueJob, now: number): number {
  if (job.startedAt === undefined) return 0;
  const end = job.endedAt ?? now;
  return Math.max(0, end - job.startedAt);
}

function jobProgress(job: QueueJob, now: number): number {
  if (job.progress !== undefined) return Math.max(0, Math.min(1, job.progress));
  if (job.estimate && job.estimate > 0 && job.startedAt !== undefined) {
    return Math.max(0.04, Math.min(0.96, (now - job.startedAt) / job.estimate));
  }
  return 0.35;
}

function computeWaitP95(jobs: readonly QueueJob[], now: number): number {
  const waits = jobs.map((j) => jobWaitMs(j, now));
  if (waits.length === 0) return 0;
  const sorted = [...waits];
  for (let i = 1; i < sorted.length; i += 1) {
    const cur = sorted[i]!;
    let j = i - 1;
    while (j >= 0 && sorted[j]! > cur) {
      sorted[j + 1] = sorted[j]!;
      j -= 1;
    }
    sorted[j + 1] = cur;
  }
  const idx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
  return sorted[idx]!;
}

function computeDepthSeries(
  jobs: readonly QueueJob[],
  now: number,
  windowMs: number,
): { series: DepthPoint[]; peak: number; avg: number } {
  const buckets = 36;
  const start = now - windowMs;
  const step = windowMs / buckets;
  const series: DepthPoint[] = [];
  let peak = 0;
  let sum = 0;
  for (let i = 0; i <= buckets; i += 1) {
    const t = start + i * step;
    let depth = 0;
    for (const j of jobs) {
      if (j.enqueuedAt > t) continue;
      const leftQueue = j.startedAt ?? (j.status === "queued" ? Infinity : (j.endedAt ?? t));
      if (leftQueue > t) depth += 1;
    }
    if (depth > peak) peak = depth;
    sum += depth;
    series.push({ t, depth });
  }
  return { series, peak, avg: Math.round((sum / series.length) * 10) / 10 };
}

function assignWorkers(workers: readonly QueueWorker[], running: readonly QueueJob[]) {
  const byWorker = new Map<string, QueueJob>();
  const unassigned: QueueJob[] = [];
  for (const job of running) {
    if (job.worker && !byWorker.has(job.worker)) byWorker.set(job.worker, job);
    else unassigned.push(job);
  }
  for (const w of workers) {
    if (!byWorker.has(w.id) && unassigned.length > 0) byWorker.set(w.id, unassigned.shift()!);
  }
  const ordered: QueueJob[] = [];
  for (const w of workers) {
    const j = byWorker.get(w.id);
    if (j) ordered.push(j);
  }
  return { byWorker, ordered };
}

function partitionQueueJobs(jobs: readonly QueueJob[], now: number, windowMs: number) {
  const queuedRaw: QueueJob[] = [];
  const runningRaw: QueueJob[] = [];
  let recentDone = 0;
  let recentFailed = 0;
  let finishedInWindow = 0;
  const cutoff = now - windowMs;
  for (const job of jobs) {
    if (job.status === "queued") queuedRaw.push(job);
    else if (job.status === "running") runningRaw.push(job);
    else if (job.status === "failed") recentFailed += 1;
    else {
      recentDone += 1;
      if ((job.endedAt ?? now) >= cutoff) finishedInWindow += 1;
    }
  }
  return { queuedRaw, runningRaw, recentDone, recentFailed, finishedInWindow };
}

function buildQueueSnapshot(
  jobs: readonly QueueJob[],
  workers: readonly QueueWorker[],
  now: number,
  windowMs: number,
  rateLimits?: readonly QueueRateLimit[],
  totals?: QueueTotals,
  backpressure?: number,
): QueueSnapshot {
  const { queuedRaw, runningRaw, recentDone, recentFailed, finishedInWindow } = partitionQueueJobs(
    jobs,
    now,
    windowMs,
  );

  const queued = sortedJobs(queuedRaw, (a, b) => {
    const pDiff = PRIORITY_RANK[a.priority ?? "normal"] - PRIORITY_RANK[b.priority ?? "normal"];
    return pDiff !== 0 ? pDiff : a.enqueuedAt - b.enqueuedAt;
  });
  const { byWorker, ordered } = assignWorkers(workers, runningRaw);
  const activeRateLimit = rateLimits?.find((r) => now >= r.from && now < r.until) ?? null;
  const { series, peak, avg } = computeDepthSeries(jobs, now, windowMs);
  const throughputPerMin = Math.round((finishedInWindow / Math.max(1000, windowMs)) * 60000);

  return {
    queued,
    runningByWorker: byWorker,
    runningOrdered: ordered,
    navOrder: [...ordered, ...queued],
    doneCount: totals?.done ?? recentDone,
    failedCount: totals?.failed ?? recentFailed,
    throughputPerMin,
    waitP95Ms: computeWaitP95(jobs, now),
    activeRateLimit,
    overBackpressure: backpressure !== undefined && queued.length >= backpressure,
    depthSeries: series,
    depthPeak: peak,
    depthAvg: avg,
  };
}
function useQueueClock(controlledNow: number | undefined, hasWork: boolean): number {
  const [tick, setTick] = useState(() => controlledNow ?? Date.now());
  useEffect(() => {
    if (controlledNow !== undefined || !hasWork) return;
    const id = window.setInterval(() => setTick(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [controlledNow, hasWork]);
  return controlledNow ?? tick;
}

function measureQueueAnchor(root: HTMLElement | null, btn: HTMLElement): QueueAnchor {
  if (!root) return { x: 8, y: 56, above: false };
  const rb = root.getBoundingClientRect();
  const bb = btn.getBoundingClientRect();
  const cardW = Math.min(276, Math.max(200, rb.width - 16));
  const x = Math.max(
    8,
    Math.min(rb.width - cardW - 8, bb.left - rb.left + bb.width / 2 - cardW / 2),
  );
  const above = rb.bottom - bb.bottom < 220 && bb.top - rb.top > 220;
  return { x, y: above ? bb.top - rb.top - 8 : bb.bottom - rb.top + 8, above };
}

function useQueueAnnouncements(snap: QueueSnapshot, jobs: readonly QueueJob[]): string {
  const [message, setMessage] = useState("");
  const prevRef = useRef({ limited: false, over: false, failed: snap.failedCount, retries: 0 });
  useEffect(() => {
    const prev = prevRef.current;
    const limited = snap.activeRateLimit !== null;
    const retries = jobs.filter((j) => j.status === "queued" && (j.attempt ?? 1) > 1).length;
    if (limited && !prev.limited) setMessage("已触发服务限流，运行中任务暂停");
    else if (!limited && prev.limited) setMessage("限流已结束，队列恢复执行");
    else if (snap.overBackpressure && !prev.over)
      setMessage(`排队数已达背压阈值 ${snap.queued.length}`);
    else if (snap.failedCount > prev.failed)
      setMessage(`有任务执行失败，当前共 ${snap.failedCount} 项失败`);
    else if (retries > prev.retries) setMessage("失败任务已重新入队等待重试");
    prevRef.current = { limited, over: snap.overBackpressure, failed: snap.failedCount, retries };
  }, [snap.activeRateLimit, snap.overBackpressure, snap.queued.length, snap.failedCount, jobs]);
  return message;
}

function nextIndexForKey(key: string, idx: number, len: number): number {
  if (key === "ArrowDown" || key === "ArrowRight") return Math.min(len - 1, idx + 1);
  if (key === "ArrowUp" || key === "ArrowLeft") return Math.max(0, idx - 1);
  if (key === "Home") return 0;
  if (key === "End") return len - 1;
  return -1;
}

function useQueueNavigation(
  props: AgentQueueProps,
  navOrder: readonly QueueJob[],
  rootRef: React.RefObject<HTMLElement | null>,
) {
  const [innerOpen, setInnerOpen] = useState<string | null>(props.defaultOpenId ?? null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<QueueAnchor>({ x: 8, y: 72, above: false });
  const btnMap = useRef<Map<string, HTMLButtonElement>>(new Map());
  const triggerRef = useRef<HTMLElement | null>(null);

  const openId = props.openId !== undefined ? props.openId : innerOpen;
  const activeId =
    focusedId && navOrder.some((j) => j.id === focusedId) ? focusedId : (navOrder[0]?.id ?? null);

  const registerBtn = (id: string, el: HTMLButtonElement | null) => {
    if (el) btnMap.current.set(id, el);
    else btnMap.current.delete(id);
  };

  const setOpen = (next: string | null, job?: QueueJob) => {
    if (props.openId === undefined) setInnerOpen(next);
    props.onOpenChange?.(next, job);
  };

  const onSelect = (job: QueueJob, el: HTMLButtonElement) => {
    setFocusedId(job.id);
    triggerRef.current = el;
    setAnchor(measureQueueAnchor(rootRef.current, el));
    const next = openId === job.id ? null : job.id;
    setOpen(next, next ? job : undefined);
  };

  const onJobKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, jobId: string) => {
    const idx = navOrder.findIndex((j) => j.id === jobId);
    if (idx < 0) return;
    const nextIdx = nextIndexForKey(event.key, idx, navOrder.length);
    if (nextIdx < 0 || nextIdx === idx) return;
    event.preventDefault();
    const target = navOrder[nextIdx]!;
    setFocusedId(target.id);
    btnMap.current.get(target.id)?.focus();
  };

  return { openId, activeId, anchor, triggerRef, registerBtn, setOpen, onSelect, onJobKeyDown };
}
function splitQueueProps(props: AgentQueueProps) {
  const {
    jobs,
    workers,
    now,
    rateLimits,
    paused = false,
    onPausedChange,
    onConcurrencyChange,
    minConcurrency = 1,
    maxConcurrency = 8,
    backpressure,
    window: windowMs = 120000,
    totals,
    openId: _oi,
    defaultOpenId: _doi,
    onOpenChange: _ooc,
    onPromote,
    onCancel,
    title = "任务队列",
    name,
    className,
    ...rest
  } = props;
  return {
    jobs,
    workers,
    now,
    rateLimits,
    paused,
    onPausedChange,
    onConcurrencyChange,
    minConcurrency,
    maxConcurrency,
    backpressure,
    windowMs,
    totals,
    onPromote,
    onCancel,
    title,
    name,
    className,
    rest,
  };
}

interface QueueBodyProps {
  p: ReturnType<typeof splitQueueProps>;
  snap: QueueSnapshot;
  clock: number;
  instanceId: string;
  nav: ReturnType<typeof useQueueNavigation>;
}

function QueueBody({ p, snap, clock, instanceId, nav }: QueueBodyProps) {
  return (
    <>
      <QueueHeader
        title={p.title}
        name={p.name}
        paused={p.paused}
        rateLimit={snap.activeRateLimit}
        now={clock}
        workerCount={p.workers.length}
        minConcurrency={p.minConcurrency}
        maxConcurrency={p.maxConcurrency}
        onPausedChange={p.onPausedChange}
        onConcurrencyChange={p.onConcurrencyChange}
      />
      <QueueMetrics snap={snap} workerCount={p.workers.length} />
      <LayoutGroup id={instanceId}>
        <QueueFlow
          snap={snap}
          workers={p.workers}
          cb={{
            activeId: nav.activeId,
            openId: nav.openId,
            now: clock,
            rateLimited: snap.activeRateLimit !== null,
            registerBtn: nav.registerBtn,
            onJobKeyDown: nav.onJobKeyDown,
            onSelect: nav.onSelect,
          }}
        />
      </LayoutGroup>
      <QueueDepthChart
        series={snap.depthSeries}
        peak={snap.depthPeak}
        avg={snap.depthAvg}
        waiting={snap.queued.length}
        now={clock}
        windowMs={p.windowMs}
        backpressure={p.backpressure}
        rateLimits={p.rateLimits}
      />
    </>
  );
}

export function AgentQueue(props: AgentQueueProps) {
  const p = splitQueueProps(props);
  const rootRef = useRef<HTMLElement>(null);
  const instanceId = useId();
  const hasWork = p.jobs.some((j) => j.status === "queued" || j.status === "running");
  const clock = useQueueClock(p.now, hasWork && !p.paused);
  const snap = useMemo(
    () =>
      buildQueueSnapshot(
        p.jobs,
        p.workers,
        clock,
        p.windowMs,
        p.rateLimits,
        p.totals,
        p.backpressure,
      ),
    [p.jobs, p.workers, clock, p.windowMs, p.rateLimits, p.totals, p.backpressure],
  );
  const nav = useQueueNavigation(props, snap.navOrder, rootRef);
  const announcement = useQueueAnnouncements(snap, p.jobs);
  const openJob = nav.openId ? (p.jobs.find((j) => j.id === nav.openId) ?? null) : null;

  return (
    <section
      ref={rootRef}
      data-slot="agent-queue"
      aria-label={`${p.title} ${instanceId}`}
      className={cn(queueStyles.shell, p.className)}
      {...p.rest}
    >
      <QueueBody p={p} snap={snap} clock={clock} instanceId={instanceId} nav={nav} />
      <QueueJobDialog
        job={openJob}
        workers={p.workers}
        now={clock}
        anchor={nav.anchor}
        triggerRef={nav.triggerRef}
        onClose={() => nav.setOpen(null)}
        onPromote={p.onPromote}
        onCancel={p.onCancel}
      />
      <output aria-live="polite" className="sr-only">
        {announcement}
      </output>
    </section>
  );
}
