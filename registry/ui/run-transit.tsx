// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { ArrowRight, Route } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type ComponentProps, type ReactNode, useSyncExternalStore } from "react";

export const rtRoot =
  "@container/rt group/rt mx-auto box-border w-full max-w-[31.25rem] min-w-0 font-sans text-xs leading-4 text-card-foreground tabular-nums [&_*]:box-border";

export const rtFrame =
  "flex flex-col overflow-hidden rounded-2xl bg-card shadow-xs ring-1 ring-border group-data-[surface=classic]/rt:rounded-[20px] group-data-[surface=classic]/rt:bg-muted group-data-[surface=classic]/rt:p-1.5 group-data-[surface=classic]/rt:pt-0 dark:group-data-[surface=classic]/rt:bg-card/85";

export const rtHeader =
  "flex min-h-12 items-center justify-between gap-2.5 border-0 border-b border-solid border-border bg-muted/40 px-4 py-2.5 group-data-[surface=classic]/rt:border-0 group-data-[surface=classic]/rt:bg-transparent group-data-[surface=classic]/rt:px-2.5 group-data-[surface=classic]/rt:py-2 dark:bg-background/35 dark:group-data-[surface=classic]/rt:bg-transparent";

export const rtPanel =
  "flex flex-col gap-5 px-4 pt-5 pb-4 @min-[24rem]/rt:px-5 group-data-[surface=classic]/rt:rounded-[14px] group-data-[surface=classic]/rt:bg-card group-data-[surface=classic]/rt:shadow-2xs group-data-[surface=classic]/rt:ring-1 group-data-[surface=classic]/rt:ring-border dark:group-data-[surface=classic]/rt:bg-muted/75";

export const rtIconBadge =
  "inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-card text-trail-strong ring-1 ring-border shadow-2xs group-data-[surface=classic]/rt:rounded-lg";

export const rtActionBtn =
  "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-card px-2.5 font-sans text-xs font-medium text-card-foreground ring-1 ring-border transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring group-data-[surface=classic]/rt:rounded-full group-data-[surface=classic]/rt:shadow-2xs motion-reduce:transition-none";

export const rtPill =
  "relative z-[1] inline-flex shrink-0 items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-[10.5px] leading-none font-semibold tracking-wide uppercase shadow-2xs ring-1 ring-border";

export const rtTrack =
  "relative h-5 w-full overflow-hidden rounded-full bg-muted/80 ring-1 ring-border/75 dark:bg-background/70";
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

export interface RunTransitProps extends Omit<ComponentProps<"div">, "children"> {
  from: RunTransitEndpoint;
  to: RunTransitEndpoint;
  progress: number;
  eta?: number;
  took?: number;
  status?: RunTransitStatus;
  agent: RunTransitAgent;
  title?: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  surface?: RunTransitSurface;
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

function clampProgress(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function formatDurationMs(ms?: number) {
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

function TransitPixelMark({
  agentId,
  busy,
  reduced,
}: {
  agentId: string;
  busy: boolean;
  reduced: boolean;
}) {
  const seed = markSeed(agentId);
  const animate = busy && !reduced;
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-white/20 text-white"
    >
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
              animate={animate ? { opacity: [0.4, 1, 0.4] } : { opacity: 1 }}
              transition={
                animate
                  ? { duration: 0.96, repeat: Infinity, delay: (r + c) * 0.12 }
                  : { duration: 0.15 }
              }
            />
          );
        })}
      </svg>
    </span>
  );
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

function pillSpec(status: RunTransitStatus, eta?: number, took?: number) {
  if (status === "done") {
    return { prefix: "DONE", value: formatDurationMs(took), tone: "text-success" };
  }
  if (status === "failed") {
    return { prefix: "FAILED", value: formatDurationMs(took ?? eta), tone: "text-destructive" };
  }
  if (status === "paused") {
    return { prefix: "PAUSED", value: formatDurationMs(eta), tone: "text-muted-foreground" };
  }
  return { prefix: "ETA", value: formatDurationMs(eta), tone: "text-commit-release" };
}

function RoutePill({
  status,
  eta,
  took,
  reduced,
}: {
  status: RunTransitStatus;
  eta?: number;
  took?: number;
  reduced: boolean;
}) {
  const spec = pillSpec(status, eta, took);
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

function ProgressBar({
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
      ? "linear-gradient(90deg, var(--ui-context-user), var(--ui-destructive))"
      : "linear-gradient(90deg, var(--ui-context-tool), var(--ui-trail) 55%, var(--ui-context-file))";
  return (
    <div className={rtTrack}>
      <progress
        value={pct}
        max={100}
        aria-valuenow={pct}
        aria-label={ariaLabel}
        className="sr-only"
      />
      <div
        aria-hidden="true"
        style={{
          width: `max(24px, ${pct}%)`,
          backgroundImage: fillBg,
        }}
        className="relative flex h-full items-center justify-end overflow-hidden rounded-full pe-1 transition-[width] duration-200 ease-out motion-reduce:transition-none"
      >
        {status === "running" && !reduced && (
          <motion.span
            aria-hidden="true"
            initial={{ x: "-100%" }}
            animate={{ x: "200%" }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent"
          />
        )}
        <TransitPixelMark agentId={agentId} busy={status === "running"} reduced={reduced} />
      </div>
    </div>
  );
}

function progressAriaLabel(raw: RunTransitProps, status: RunTransitStatus, pct: number) {
  const route = `${raw.agent.name}：${raw.from.code} 至 ${raw.to.code}`;
  if (status === "done") return `${route}，已完成，耗时 ${formatDurationMs(raw.took)}`;
  if (status === "failed") return `${route}，迁移失败，进度 ${pct}%`;
  if (status === "paused") return `${route}，已暂停，进度 ${pct}%`;
  return `${route}，进度 ${pct}%，预计剩余 ${formatDurationMs(raw.eta)}`;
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
    actionLabel: _al,
    onAction: _oa,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

export function RunTransit(raw: RunTransitProps) {
  const reduced = useReducedMotionPref();
  const status = raw.status ?? "running";
  const pct = status === "done" ? 100 : Math.round(clampProgress(raw.progress) * 100);
  const ariaLabel = progressAriaLabel(raw, status, pct);

  return (
    <div
      {...stripTransitProps(raw)}
      data-slot="run-transit"
      data-surface={raw.surface ?? "clean"}
      className={cn(rtRoot, raw.className)}
    >
      <div className={rtFrame}>
        <div className={rtHeader}>
          <div className="flex min-w-0 items-center gap-2.5">
            <span aria-hidden="true" className={rtIconBadge}>
              {raw.icon ?? <Route size={13} />}
            </span>
            <span className="truncate text-[0.875rem] leading-5 font-semibold text-card-foreground">
              {raw.title ?? "迁移任务"}
            </span>
          </div>
          {raw.onAction && (
            <button type="button" onClick={raw.onAction} className={rtActionBtn}>
              <span>{raw.actionLabel ?? "查看"}</span>
              <ArrowRight size={12} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className={rtPanel}>
          <div className="flex items-center gap-2">
            <EndpointColumn endpoint={raw.from} align="start" />
            <RoutePill status={status} eta={raw.eta} took={raw.took} reduced={reduced} />
            <EndpointColumn endpoint={raw.to} align="end" />
          </div>
          <ProgressBar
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
