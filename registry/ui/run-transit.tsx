// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type ComponentProps, type ReactNode, useMemo, useSyncExternalStore } from "react";

export const rtRoot =
  "@container/rt group/rt mx-auto box-border w-full max-w-[31.25rem] min-w-0 font-sans text-xs leading-4 text-card-foreground tabular-nums [&_*]:box-border";

export const rtFrame =
  "flex flex-col overflow-hidden rounded-[20px] bg-muted/55 p-1.5 pt-0 shadow-[var(--ui-shadow-sm)] ring-1 ring-border/75 group-data-[surface=classic]/rt:bg-muted group-data-[surface=classic]/rt:shadow-[var(--ui-shadow-md)] dark:bg-card/85";

export const rtHeader =
  "flex min-h-12 items-center justify-between gap-2.5 px-3 py-2.5 group-data-[surface=classic]/rt:px-2.5 group-data-[surface=classic]/rt:py-2";

export const rtPanel =
  "flex flex-col gap-5 rounded-[14px] bg-card px-5 pt-5 pb-5 shadow-2xs ring-1 ring-border/75 dark:bg-card/95";

export const rtIconBadge =
  "inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-card text-trail-strong ring-1 ring-border/80 shadow-2xs";

export const rtActionBtn =
  "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-card px-2.5 font-sans text-xs font-medium text-card-foreground ring-1 ring-border/85 shadow-2xs transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring group-data-[surface=classic]/rt:rounded-full motion-reduce:transition-none";

export const rtPill =
  "relative z-[1] inline-flex shrink-0 items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-[10.5px] leading-none font-semibold tracking-wide uppercase shadow-2xs ring-1 ring-border/80";

export const rtTrack =
  "relative h-[22px] w-full overflow-hidden rounded-full bg-muted/70 p-[2px] ring-1 ring-border/55 dark:bg-background/70";
export type RunTransitStatus = "running" | "paused" | "done" | "failed";
export type RunTransitSurface = "clean" | "classic";

export interface RunTransitEndpoint {
  code: string;
  label?: string;
}

export interface RunTransitAgent {
  id: string;
  name: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface RunTransitLabels {
  /** 未传 title 时的默认标题 */
  title: string;
  /** 右上角动作按钮文字 */
  action: string;
  /** 状态胶囊前缀 */
  eta: string;
  done: string;
  failed: string;
  paused: string;
  /** 进度条无障碍名称中的路线描述 */
  route: (agent: string, from: string, to: string) => string;
  /** 进度条无障碍名称：按状态生成 */
  runningAria: (route: string, pct: number, eta: string) => string;
  doneAria: (route: string, took: string) => string;
  failedAria: (route: string, pct: number) => string;
  pausedAria: (route: string, pct: number) => string;
}

export interface RunTransitProps extends Omit<ComponentProps<"div">, "children" | "title"> {
  from: RunTransitEndpoint;
  to: RunTransitEndpoint;
  /** 任务进度 0~1，越界与 NaN 自动钳制 */
  progress: number;
  /** 运行中剩余毫秒数 */
  eta?: number;
  /** 完成后总耗时毫秒数 */
  took?: number;
  status?: RunTransitStatus;
  agent: RunTransitAgent;
  /** 顶栏标题，默认 labels.title */
  title?: ReactNode;
  icon?: ReactNode;
  /** 提供时右上角渲染动作按钮 */
  onAction?: () => void;
  surface?: RunTransitSurface;
  /** 覆盖时长格式化（毫秒），默认 "10M 06S" / "1H 05M" */
  formatDuration?: (ms: number | undefined) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<RunTransitLabels>;
}
export const DEFAULT_RUN_TRANSIT_LABELS: RunTransitLabels = {
  title: "迁移任务",
  action: "查看",
  eta: "ETA",
  done: "DONE",
  failed: "FAILED",
  paused: "PAUSED",
  route: (agent, from, to) => `${agent}：${from} 至 ${to}`,
  runningAria: (route, pct, eta) => `${route}，进度 ${pct}%，预计剩余 ${eta}`,
  doneAria: (route, took) => `${route}，已完成，耗时 ${took}`,
  failedAria: (route, pct) => `${route}，迁移失败，进度 ${pct}%`,
  pausedAria: (route, pct) => `${route}，已暂停，进度 ${pct}%`,
};

function clampProgress(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/** 默认时长格式：不足 1 小时为 "10M 06S"，否则为 "1H 05M" */
export function formatTransitDuration(ms?: number) {
  if (ms === undefined || !Number.isFinite(ms)) return "0M 00S";
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hours > 0) return `${hours}H ${String(mins).padStart(2, "0")}M`;
  return `${mins}M ${String(secs).padStart(2, "0")}S`;
}
function markSeed(id: string) {
  let seed = 0;
  for (let i = 0; i < id.length; i++) seed = Math.imul(31, seed) + id.charCodeAt(i);
  return seed;
}

function RouteDualDotIcon() {
  return (
    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none">
      <path
        d="M4.5 4.25H9.25C10.9 4.25 11.75 5.1 11.75 6.25C11.75 7.4 10.9 8.15 9.25 8.15H6.75C5.1 8.15 4.25 8.9 4.25 10.05C4.25 11.2 5.1 11.75 6.75 11.75H11.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx="4" cy="4.25" r="1.75" fill="currentColor" />
      <circle cx="12" cy="11.75" r="1.75" fill="currentColor" />
    </svg>
  );
}

function PixelDotsSvg({ seed, animate }: { seed: number; animate: boolean }) {
  return (
    <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor">
      {Array.from({ length: 9 }, (_, i) => {
        if (((seed >>> i) & 1) === 0 && i !== 4) return null;
        const r = Math.floor(i / 3);
        const c = i % 3;
        return (
          <motion.rect
            key={i}
            x={c * 4.5}
            y={r * 4.5}
            width="3"
            height="3"
            rx="0.6"
            initial={false}
            animate={animate ? { opacity: [0.35, 1, 0.35] } : { opacity: 1 }}
            transition={
              animate
                ? { duration: 0.9, repeat: Infinity, delay: (r + c) * 0.11 }
                : { duration: 0.15 }
            }
          />
        );
      })}
    </svg>
  );
}

function TransitPixelMark({
  agentId,
  busy,
  reduced,
  failed,
}: {
  agentId: string;
  busy: boolean;
  reduced: boolean;
  failed?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      style={{
        backgroundColor: failed ? "var(--ui-destructive)" : "var(--ui-trail)",
        boxShadow: failed
          ? "0 0 10px color-mix(in oklab, var(--ui-destructive) 55%, transparent)"
          : "0 0 12px color-mix(in oklab, var(--ui-trail) 60%, transparent)",
      }}
      className="relative z-[2] inline-flex size-[18px] shrink-0 items-center justify-center rounded-[5px] text-white"
    >
      <PixelDotsSvg animate={busy && !reduced} seed={markSeed(agentId)} />
    </span>
  );
}

function TransitSheen() {
  return (
    <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
      <motion.span
        initial={{ x: "-100%" }}
        animate={{ x: "220%" }}
        transition={{ duration: 1.7, repeat: Infinity, ease: "linear" }}
        className="block h-full w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent"
      />
    </span>
  );
}

function TransitProgressBar({
  pct,
  status,
  agentId,
  ariaLabel,
  reduced,
}: {
  pct: number;
  status: RunTransitStatus;
  agentId: string;
  ariaLabel: string;
  reduced: boolean;
}) {
  const fillBg =
    status === "failed"
      ? "linear-gradient(90deg, color-mix(in oklab, var(--ui-destructive) 12%, transparent), color-mix(in oklab, var(--ui-destructive) 36%, transparent))"
      : "linear-gradient(90deg, color-mix(in oklab, var(--ui-trail) 10%, transparent), color-mix(in oklab, var(--ui-trail) 30%, transparent))";
  return (
    <div className={rtTrack}>
      <progress
        value={pct}
        max={100}
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={ariaLabel}
        className="sr-only"
      />
      <div
        aria-hidden="true"
        style={{ width: `max(20px, ${pct}%)`, backgroundImage: fillBg }}
        className="relative flex h-full items-center justify-end overflow-visible rounded-full transition-[width] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none"
      >
        {status === "running" && !reduced && <TransitSheen />}
        <TransitPixelMark
          agentId={agentId}
          busy={status === "running"}
          failed={status === "failed"}
          reduced={reduced}
        />
      </div>
    </div>
  );
}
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

function EndpointColumn({
  endpoint,
  align,
}: {
  endpoint: RunTransitEndpoint;
  align: "start" | "end";
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-0.5",
        align === "end" ? "items-end text-end" : "items-start text-start",
      )}
    >
      <span
        dir="auto"
        title={endpoint.code}
        className="max-w-full truncate text-[15px] leading-5 font-semibold tracking-tight text-card-foreground"
      >
        {endpoint.code}
      </span>
      {endpoint.label && (
        <span
          dir="auto"
          title={endpoint.label}
          className="max-w-full truncate text-xs leading-4 text-muted-foreground"
        >
          {endpoint.label}
        </span>
      )}
    </div>
  );
}

interface TransitView {
  labels: RunTransitLabels;
  format: (ms: number | undefined) => string;
}

function pillSpec(status: RunTransitStatus, view: TransitView, eta?: number, took?: number) {
  const { labels, format } = view;
  if (status === "done") return { prefix: labels.done, value: format(took), tone: "text-success" };
  if (status === "failed") {
    return { prefix: labels.failed, value: format(took ?? eta), tone: "text-destructive" };
  }
  if (status === "paused") {
    return { prefix: labels.paused, value: format(eta), tone: "text-muted-foreground" };
  }
  return { prefix: labels.eta, value: format(eta), tone: "text-commit-release" };
}

function RoutePill({
  status,
  eta,
  took,
  reduced,
  view,
}: {
  status: RunTransitStatus;
  eta?: number;
  took?: number;
  reduced: boolean;
  view: TransitView;
}) {
  const spec = pillSpec(status, view, eta, took);
  return (
    <div aria-hidden="true" className="relative flex flex-[1.15] items-center justify-center px-2">
      <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-border" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={status}
          initial={reduced ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={reduced ? { duration: 0 } : { duration: 0.18 }}
          className={rtPill}
        >
          <span className="text-muted-foreground">{spec.prefix}</span>
          <span className="text-border">·</span>
          <span className={cn("tabular-nums", spec.tone)}>{spec.value}</span>
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

function progressAriaLabel(
  raw: RunTransitProps,
  status: RunTransitStatus,
  pct: number,
  view: TransitView,
) {
  const { labels, format } = view;
  const route = labels.route(raw.agent.name, raw.from.code, raw.to.code);
  if (status === "done") return labels.doneAria(route, format(raw.took));
  if (status === "failed") return labels.failedAria(route, pct);
  if (status === "paused") return labels.pausedAria(route, pct);
  return labels.runningAria(route, pct, format(raw.eta));
}

function stripTransitProps(raw: RunTransitProps) {
  const {
    from: _f,
    to: _t,
    progress: _p,
    eta: _e,
    took: _tk,
    status: _s,
    agent: _a,
    title: _ti,
    icon: _i,
    onAction: _oa,
    surface: _sf,
    formatDuration: _fd,
    labels: _l,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function TransitHeader({
  icon,
  title,
  actionLabel,
  onAction,
}: {
  icon: RunTransitProps["icon"];
  title: RunTransitProps["title"];
  actionLabel: string;
  onAction?: () => void;
}) {
  return (
    <div data-slot="run-transit-header" className={rtHeader}>
      <div className="flex min-w-0 items-center gap-2.5">
        <span aria-hidden="true" className={rtIconBadge}>
          {icon ?? <RouteDualDotIcon />}
        </span>
        <span className="truncate text-[0.875rem] leading-5 font-semibold text-card-foreground">
          {title}
        </span>
      </div>
      {onAction && (
        <button type="button" onClick={onAction} className={rtActionBtn}>
          <span>{actionLabel}</span>
          <ArrowRight size={12} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function RunTransit(raw: RunTransitProps) {
  const reduced = useReducedMotionPref();
  const labels = useMemo(() => ({ ...DEFAULT_RUN_TRANSIT_LABELS, ...raw.labels }), [raw.labels]);
  const view: TransitView = { labels, format: raw.formatDuration ?? formatTransitDuration };
  const status = raw.status ?? "running";
  const pct = status === "done" ? 100 : Math.round(clampProgress(raw.progress) * 100);
  const ariaLabel = progressAriaLabel(raw, status, pct, view);

  return (
    <div
      {...stripTransitProps(raw)}
      data-slot="run-transit"
      data-surface={raw.surface ?? "clean"}
      className={cn(rtRoot, raw.className)}
    >
      <div className={rtFrame}>
        <TransitHeader
          icon={raw.icon}
          title={raw.title ?? labels.title}
          actionLabel={labels.action}
          onAction={raw.onAction}
        />
        <div data-slot="run-transit-panel" className={rtPanel}>
          <div className="flex items-center gap-2">
            <EndpointColumn endpoint={raw.from} align="start" />
            <RoutePill
              status={status}
              eta={raw.eta}
              took={raw.took}
              reduced={reduced}
              view={view}
            />
            <EndpointColumn endpoint={raw.to} align="end" />
          </div>
          <TransitProgressBar
            pct={pct}
            status={status}
            agentId={raw.agent.id}
            ariaLabel={ariaLabel}
            reduced={reduced}
          />
        </div>
      </div>
    </div>
  );
}
