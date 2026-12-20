"use client";

/**
 * Context 的子视图部件：环形进度微表盘、头部操作条与可点击分段列表。
 */
import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { Minimize2 } from "lucide-react";
import type { ReactNode } from "react";
import type { DataStatus } from "../data-state/index.js";
import type {
  ContextData,
  ContextLabels,
  ContextSegment,
  ContextSize,
  ContextSurface,
} from "./context.types.js";
import {
  CONTEXT_FOCUS_RING,
  CONTEXT_TONE_BAR,
  contextTriggerVariants,
} from "./context.variants.js";

export interface ContextView {
  labels: ContextLabels;
  formatValue: (tokens: number) => string;
  warnAt: number;
  criticalAt: number;
}

export const ContextRingIcon = ({
  pct,
  warnAt,
  criticalAt,
}: {
  pct: number;
  warnAt: number;
  criticalAt: number;
}) => {
  const radius = 5.5;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(100, Math.max(0, pct)) / 100);
  const toneClass =
    pct >= criticalAt ? "text-destructive" : pct >= warnAt ? "text-warning" : "text-signal";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cn("size-3.5 shrink-0 -rotate-90", toneClass)}
    >
      <circle
        cx="8"
        cy="8"
        r={radius}
        fill="none"
        className="stroke-border dark:stroke-white/14"
        strokeWidth="2.2"
      />
      <circle
        cx="8"
        cy="8"
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className="transition-[stroke-dashoffset] duration-(--ui-duration-slow) ease-out motion-reduce:transition-none"
      />
    </svg>
  );
};

export interface ContextHeaderProps {
  title: ReactNode;
  settled: boolean;
  data: ContextData | undefined;
  used: number;
  maxTokens: number;
  pct: number;
  showCost: boolean;
  compacting: boolean;
  view: ContextView;
  onCompact?: () => void;
}

const headerBadgeText = (p: ContextHeaderProps) => {
  if (!p.settled || !p.data) return null;
  if (p.data.savedTokens !== undefined && p.data.savedTokens > 0) {
    return p.view.labels.saved(p.view.formatValue(p.data.savedTokens));
  }
  return p.showCost && p.data.costLabel ? p.data.costLabel : null;
};

export const ContextBreakdownHeader = (p: ContextHeaderProps) => {
  const badge = headerBadgeText(p);
  const fmt = p.view.formatValue;
  return (
    <div data-slot="context-header" className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-foreground">{p.title}</span>
          {badge && (
            <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground dark:bg-white/8">
              {badge}
            </span>
          )}
        </div>
        {p.settled && p.data && (
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {fmt(p.used)} / {fmt(p.maxTokens)} · {p.pct}%
            {p.data.modelName ? ` · ${p.data.modelName}` : ""}
          </span>
        )}
      </div>
      {p.onCompact && (
        <button
          type="button"
          data-slot="context-compact-button"
          disabled={!p.settled || p.compacting}
          onClick={p.onCompact}
          className={cn(
            "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-solid border-border bg-card px-2.5 font-sans text-xs font-medium text-foreground shadow-xs transition-colors duration-(--ui-duration-fast) hover:border-foreground/20 hover:bg-accent/50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:hover:border-white/20",
            CONTEXT_FOCUS_RING,
          )}
        >
          <Minimize2 aria-hidden="true" className="size-3 text-muted-foreground" />
          <span>{p.compacting ? p.view.labels.compacting : p.view.labels.compact}</span>
        </button>
      )}
    </div>
  );
};

interface ContextLegendProps {
  segments: ContextSegment[];
  maxTokens: number;
  focusedId: string | null;
  view: ContextView;
  onSelect: (seg: ContextSegment) => void;
}

const ContextSegmentLegend = ({
  segments,
  maxTokens,
  focusedId,
  view,
  onSelect,
}: ContextLegendProps) => (
  <div data-slot="context-legend" className="flex flex-col gap-0.5">
    {segments.map((seg) => {
      const active = focusedId === seg.id;
      const barTone = CONTEXT_TONE_BAR[seg.tone ?? "signal"];
      const share = Math.round((seg.tokens / maxTokens) * 100);
      const formatted = view.formatValue(seg.tokens);
      return (
        <button
          key={seg.id}
          type="button"
          aria-pressed={active}
          onClick={() => onSelect(seg)}
          className={cn(
            `flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-solid px-2 py-1.5 text-left text-xs transition-colors duration-(--ui-duration-fast) ${CONTEXT_FOCUS_RING}`,
            active
              ? "border-border bg-secondary/80 text-foreground dark:border-white/12 dark:bg-white/10"
              : "border-transparent bg-transparent text-muted-foreground hover:bg-accent/55 hover:text-foreground",
          )}
        >
          <span className="sr-only">{view.labels.segmentAria(seg.label, share, formatted)}</span>
          <span aria-hidden="true" className="inline-flex min-w-0 items-center gap-2 truncate">
            <span className={cn("size-2 shrink-0 rounded-full", barTone)} />
            <span className={cn("truncate", active && "font-medium text-foreground")}>
              {seg.label}
            </span>
          </span>
          <span
            aria-hidden="true"
            className="inline-flex shrink-0 items-center gap-2 font-mono text-[11px] tabular-nums"
          >
            <span className="text-muted-foreground">{share}%</span>
            <span className="font-medium text-foreground">{formatted}</span>
          </span>
        </button>
      );
    })}
  </div>
);

export interface ContextBreakdownBodyProps {
  segments: ContextSegment[];
  maxTokens: number;
  remaining: number;
  pct: number;
  focusedId: string | null;
  view: ContextView;
  onSelect: (seg: ContextSegment) => void;
}

const budgetStatus = (pct: number, view: ContextView) => {
  if (pct >= view.criticalAt)
    return { tone: "text-destructive", text: view.labels.statusNearLimit };
  if (pct >= view.warnAt) return { tone: "text-warning", text: view.labels.statusSuggestCompact };
  return { tone: undefined, text: view.labels.statusHealthy };
};

export const ContextBreakdownBody = ({
  segments,
  maxTokens,
  remaining,
  pct,
  focusedId,
  view,
  onSelect,
}: ContextBreakdownBodyProps) => {
  const { tone, text } = budgetStatus(pct, view);
  return (
    <>
      <div
        data-slot="context-bar"
        className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-secondary/90 p-0.5 dark:bg-white/10"
      >
        {segments.map((seg) => (
          <div
            key={seg.id}
            style={{ width: `${Math.min(100, Math.max(2, (seg.tokens / maxTokens) * 100))}%` }}
            className={cn(
              "h-full rounded-full transition-[width,opacity] duration-(--ui-duration-slow) ease-out motion-reduce:transition-none",
              CONTEXT_TONE_BAR[seg.tone ?? "signal"],
              focusedId !== null && focusedId !== seg.id && "opacity-25",
            )}
          />
        ))}
      </div>
      <ContextSegmentLegend
        segments={segments}
        maxTokens={maxTokens}
        focusedId={focusedId}
        view={view}
        onSelect={onSelect}
      />
      <div
        data-slot="context-footer"
        className="flex items-center justify-between border-t border-solid border-border pt-2 font-mono text-[11px] text-muted-foreground tabular-nums dark:border-white/10"
      >
        <span>{view.labels.remaining(view.formatValue(remaining))}</span>
        <span className={tone}>{text}</span>
      </div>
    </>
  );
};

interface PillTriggerProps {
  status: DataStatus;
  pct: number;
  used: number;
  size: ContextSize;
  surface: ContextSurface;
  view: ContextView;
  ariaLabel?: string;
}

const triggerStatusText = (status: DataStatus, view: ContextView) =>
  status === "loading"
    ? view.labels.loading
    : status === "error"
      ? view.labels.error
      : view.labels.empty;

export const ContextPillTrigger = ({
  status,
  pct,
  used,
  size,
  surface,
  view,
  ariaLabel,
}: PillTriggerProps) => {
  const settled = status === "success";
  const formattedUsed = view.formatValue(used);
  const statusLabel = triggerStatusText(status, view);
  const label = settled
    ? view.labels.triggerAria(pct, formattedUsed)
    : view.labels.triggerStatusAria(statusLabel);

  return (
    <Popover.Trigger
      data-slot="context-trigger"
      className={contextTriggerVariants({ size, surface })}
    >
      <span className="sr-only">{ariaLabel ?? label}</span>
      <ContextRingIcon pct={settled ? pct : 0} warnAt={view.warnAt} criticalAt={view.criticalAt} />
      {settled ? (
        <>
          <span aria-hidden="true">{pct}%</span>
          <span aria-hidden="true" className="text-muted-foreground">
            · {formattedUsed}
          </span>
        </>
      ) : (
        <span aria-hidden="true" className="text-muted-foreground">
          {statusLabel}
        </span>
      )}
    </Popover.Trigger>
  );
};
