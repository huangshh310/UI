"use client";

import { cn } from "@matt-ui/utils";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useSyncExternalStore } from "react";
import { RouteDualDotIcon, TransitProgressBar } from "./run-transit.parts.js";
import type { RunTransitEndpoint, RunTransitProps, RunTransitStatus } from "./run-transit.types.js";
import {
  rtActionBtn,
  rtFrame,
  rtHeader,
  rtIconBadge,
  rtPanel,
  rtPill,
  rtRoot,
} from "./run-transit.variants.js";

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
              {raw.icon ?? <RouteDualDotIcon />}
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
