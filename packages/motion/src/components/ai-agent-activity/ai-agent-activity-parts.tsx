"use client";

import { cn } from "@matt-ui/utils";
import { AlertCircle, Check, ChevronDown, Pause, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { resolveActivityTypeLabel } from "./ai-agent-activity.model.js";
import type {
  AiAgentActivityItemData,
  AiAgentActivityLabels,
  AiAgentActivityStatus,
} from "./ai-agent-activity.types.js";
import { ACTIVITY_FOCUS_RING } from "./ai-agent-activity.variants.js";

export const ActivityHeaderTitle = ({
  title,
  collapsible,
  collapsed,
  onToggle,
}: {
  title: ReactNode;
  collapsible: boolean;
  collapsed: boolean;
  onToggle: () => void;
}) => {
  if (!collapsible) {
    return (
      <span className="truncate text-[13px] font-semibold tracking-tight text-foreground">
        {title}
      </span>
    );
  }
  return (
    <button
      type="button"
      aria-expanded={!collapsed}
      onClick={onToggle}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-solid border-transparent bg-transparent px-1 py-0.5 font-sans text-[13px] font-semibold tracking-tight text-foreground transition-colors hover:bg-secondary/75",
        ACTIVITY_FOCUS_RING,
      )}
    >
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3.5 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          collapsed && "-rotate-90",
        )}
      />
      <span className="truncate">{title}</span>
    </button>
  );
};

export const ActivityHeaderProgressLine = ({ visible, pct }: { visible: boolean; pct: number }) => {
  if (!visible || pct <= 0) return null;
  return (
    <span
      aria-hidden="true"
      style={{ width: `${pct}%` }}
      className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] bg-foreground/45 transition-[width] duration-(--ui-duration-normal)"
    />
  );
};

export const ActivityHeaderStatus = ({
  isRunning,
  completedCount,
  total,
  labels,
}: {
  isRunning: boolean;
  completedCount: number;
  total: number;
  labels: AiAgentActivityLabels;
}) => (
  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted/75 px-2 py-0.5 text-[11px] text-muted-foreground">
    {isRunning ? (
      <>
        <span className="relative inline-flex size-1.5">
          <span
            aria-hidden="true"
            className="absolute inline-flex size-full animate-ping rounded-full bg-success/60 motion-reduce:hidden"
          />
          <span
            aria-hidden="true"
            className="relative inline-flex size-1.5 rounded-full bg-success"
          />
        </span>
        <span className="font-medium text-foreground">{labels.running}</span>
      </>
    ) : (
      <span className="font-mono tabular-nums">
        {labels.completedSummary(completedCount, total)}
      </span>
    )}
  </span>
);

export const ActivityStatusGlyph = ({ status }: { status: AiAgentActivityStatus }) => {
  if (status === "running") {
    return (
      <span aria-hidden="true" className="relative inline-flex size-2 items-center justify-center">
        <span className="absolute size-3 animate-ping rounded-full bg-foreground/25 motion-reduce:hidden" />
        <span className="relative size-1.5 rounded-full bg-foreground" />
      </span>
    );
  }
  if (status === "error")
    return <AlertCircle aria-hidden="true" className="size-3 text-destructive" />;
  if (status === "cancelled")
    return <Pause aria-hidden="true" className="size-2.5 text-muted-foreground" />;
  if (status === "success") return <Check aria-hidden="true" className="size-3 stroke-[2.5]" />;
  return <span aria-hidden="true" className="size-1.5 rounded-full bg-muted-foreground/45" />;
};

const ExpandCollapseGroup = ({
  expandAllLabel,
  collapseAllLabel,
  onExpandAll,
  onCollapseAll,
}: {
  expandAllLabel: string;
  collapseAllLabel: string;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}) => (
  <div className="inline-flex shrink-0 items-center rounded-lg border border-solid border-border/80 bg-background/80 p-0.5 text-[11px]">
    <button
      type="button"
      onClick={onExpandAll}
      className={cn(
        "cursor-pointer rounded-md border-0 bg-transparent px-2 py-0.5 font-sans text-[11px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
        ACTIVITY_FOCUS_RING,
      )}
    >
      {expandAllLabel}
    </button>
    <button
      type="button"
      onClick={onCollapseAll}
      className={cn(
        "cursor-pointer rounded-md border-0 bg-transparent px-2 py-0.5 font-sans text-[11px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
        ACTIVITY_FOCUS_RING,
      )}
    >
      {collapseAllLabel}
    </button>
  </div>
);

export interface ActivityHeaderControlsProps {
  showExpandCollapse: boolean;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onRefresh?: () => void;
  refreshing: boolean;
  labels: AiAgentActivityLabels;
}

export const ActivityHeaderControls = (p: ActivityHeaderControlsProps) => (
  <div className="inline-flex shrink-0 items-center gap-1.5">
    {p.showExpandCollapse && (
      <ExpandCollapseGroup
        expandAllLabel={p.labels.expandAll}
        collapseAllLabel={p.labels.collapseAll}
        onExpandAll={p.onExpandAll}
        onCollapseAll={p.onCollapseAll}
      />
    )}
    {p.onRefresh && (
      <button
        type="button"
        aria-label={p.labels.refresh}
        disabled={p.refreshing}
        onClick={p.onRefresh}
        className={cn(
          "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border border-solid border-border/80 bg-background/80 p-0 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50",
          ACTIVITY_FOCUS_RING,
        )}
      >
        <RefreshCw aria-hidden="true" className={cn("size-3", p.refreshing && "animate-spin")} />
      </button>
    )}
  </div>
);

export interface ActivityItemTitleRowProps {
  activity: AiAgentActivityItemData;
  hasDetails: boolean;
  expanded: boolean;
  showTypeBadge: boolean;
  labels: AiAgentActivityLabels;
  formatValue: (value: number) => string;
}

const ActivityItemTrail = ({
  duration,
  hasDetails,
  expanded,
}: {
  duration?: string;
  hasDetails: boolean;
  expanded: boolean;
}) => (
  <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-muted-foreground tabular-nums">
    {duration && <span>{duration}</span>}
    {hasDetails ? (
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3.5 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          expanded && "rotate-180",
        )}
      />
    ) : (
      <span aria-hidden="true" className="inline-block size-3.5 shrink-0" />
    )}
  </span>
);

export const ActivityItemTitleRow = ({
  activity,
  hasDetails,
  expanded,
  showTypeBadge,
  labels,
  formatValue,
}: ActivityItemTitleRowProps) => {
  const durationText =
    typeof activity.duration === "number" ? formatValue(activity.duration) : activity.duration;
  return (
    <>
      <div className="flex w-full items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              "truncate text-[13px] tracking-tight",
              activity.status === "running"
                ? "font-semibold text-foreground"
                : "font-medium text-foreground/90",
            )}
          >
            {activity.title}
          </span>
          {showTypeBadge && (
            <span className="shrink-0 rounded bg-secondary/90 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground">
              {resolveActivityTypeLabel(labels, activity.type)}
            </span>
          )}
        </div>
        <ActivityItemTrail duration={durationText} hasDetails={hasDetails} expanded={expanded} />
      </div>
      {activity.description && (
        <p className="m-0 mt-0.5 text-xs leading-relaxed text-muted-foreground">
          {activity.description}
        </p>
      )}
    </>
  );
};
