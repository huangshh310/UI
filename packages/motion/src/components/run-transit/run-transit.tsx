"use client";

import { cn } from "@matt-ui/utils";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useSyncExternalStore } from "react";
import { RouteDualDotIcon, TransitProgressBar } from "./run-transit.parts.js";
import {
  clampProgress,
  DEFAULT_RUN_TRANSIT_LABELS,
  formatTransitDuration,
} from "./run-transit.model.js";
import type {
  RunTransitEndpoint,
  RunTransitLabels,
  RunTransitProps,
  RunTransitStatus,
} from "./run-transit.types.js";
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
