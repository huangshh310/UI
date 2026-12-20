"use client";

import { DataState } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ActivityHeaderControls,
  ActivityHeaderProgressLine,
  ActivityHeaderStatus,
  ActivityHeaderTitle,
  ActivityItemTitleRow,
  ActivityStatusGlyph,
} from "./ai-agent-activity-parts.js";
import {
  ActivityCtx,
  nativeActivityDivProps,
  useActivityController,
  useAiAgentActivity,
} from "./ai-agent-activity.context.js";
import { ActivityDetailsDrawer } from "./ai-agent-activity.drawer.js";
import type {
  AiAgentActivityData,
  AiAgentActivityHeaderProps,
  AiAgentActivityItemData,
  AiAgentActivityItemProps,
  AiAgentActivityLabels,
  AiAgentActivityProps,
  AiAgentActivityTimelineProps,
  AiAgentActivityVariant,
} from "./ai-agent-activity.types.js";
import {
  ACTIVITY_COLLAPSE_TRANSITION,
  ACTIVITY_FOCUS_RING,
  ACTIVITY_SHELL_VARIANT,
  ACTIVITY_STATUS_CIRCLE,
} from "./ai-agent-activity.variants.js";

export { useAiAgentActivity };

const calcCompletionPct = (activities: readonly AiAgentActivityItemData[]) => {
  if (activities.length === 0) return 0;
  const done = activities.filter((a) => a.status === "success").length;
  return Math.round((done / activities.length) * 100);
};

const headerPadding = (variant: AiAgentActivityVariant, compact: boolean) =>
  variant === "ghost" ? "px-1 py-1.5" : compact ? "px-3.5 py-2.5" : "px-4 py-3";

const ActivityHeaderLeft = ({
  title,
  agentName,
  settled,
  completedCount,
}: {
  title?: AiAgentActivityHeaderProps["title"];
  agentName?: string;
  settled: boolean;
  completedCount: number;
}) => {
  const ctx = useAiAgentActivity();
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <ActivityHeaderTitle
        title={title ?? ctx.labels.defaultTitle}
        collapsible={ctx.collapsible}
        collapsed={ctx.collapsed}
        onToggle={ctx.toggleCollapsed}
      />
      {agentName && (
        <span className="truncate font-mono text-[11px] text-muted-foreground">{agentName}</span>
      )}
      {settled && (
        <ActivityHeaderStatus
          isRunning={ctx.isRunning}
          completedCount={completedCount}
          total={ctx.activities.length}
          labels={ctx.labels}
        />
      )}
    </div>
  );
};

export const AiAgentActivityHeader = ({
  title,
  agentName,
  showControls = true,
  className,
  ...rest
}: AiAgentActivityHeaderProps) => {
  const ctx = useAiAgentActivity();
  const completedCount = ctx.activities.filter((a) => a.status === "success").length;
  const settled = ctx.dataStatus === "success";
  const showDivider = ctx.variant !== "ghost" && !ctx.collapsed;
  const showExpandCollapse = settled && showControls && !ctx.collapsed;

  return (
    <div
      {...rest}
      data-slot="ai-agent-activity-header"
      className={cn(
        "relative flex flex-wrap items-center justify-between gap-2 select-none",
        showDivider && "border-b border-solid border-border/75 bg-muted/25",
        headerPadding(ctx.variant, ctx.compact),
        className,
      )}
    >
      <ActivityHeaderLeft
        title={title}
        agentName={agentName}
        settled={settled}
        completedCount={completedCount}
      />
      {(showExpandCollapse || ctx.onRefresh) && (
        <ActivityHeaderControls
          showExpandCollapse={showExpandCollapse}
          onExpandAll={ctx.expandAll}
          onCollapseAll={ctx.collapseAll}
          onRefresh={ctx.onRefresh}
          refreshing={ctx.dataStatus === "loading"}
          labels={ctx.labels}
        />
      )}
      <ActivityHeaderProgressLine
        visible={settled && showDivider}
        pct={calcCompletionPct(ctx.activities)}
      />
    </div>
  );
};

const ItemContentShell = ({
  activity,
  hasDetails,
  expanded,
  showTypeBadge,
  labels,
  formatValue,
  onToggle,
}: {
  activity: AiAgentActivityItemData;
  hasDetails: boolean;
  expanded: boolean;
  showTypeBadge: boolean;
  labels: AiAgentActivityLabels;
  formatValue: (value: number) => string;
  onToggle: () => void;
}) => {
  const row = (
    <ActivityItemTitleRow
      activity={activity}
      hasDetails={hasDetails}
      expanded={expanded}
      showTypeBadge={showTypeBadge}
      labels={labels}
      formatValue={formatValue}
    />
  );
  if (!hasDetails) return <div>{row}</div>;
  return (
    <button
      type="button"
      aria-expanded={expanded}
      onClick={onToggle}
      className={cn(
        "-mx-2 flex w-[calc(100%+1rem)] cursor-pointer flex-col rounded-xl border border-solid border-transparent bg-transparent px-2 py-1.5 text-left font-sans transition-colors hover:bg-muted/45 hover:text-foreground",
        ACTIVITY_FOCUS_RING,
      )}
    >
      {row}
    </button>
  );
};

export const AiAgentActivityItem = ({
  activity,
  isLast = false,
  className,
  ...rest
}: AiAgentActivityItemProps) => {
  const { expandedIds, toggleExpand, compact, showTypeBadge, labels, formatValue } =
    useAiAgentActivity();
  const expanded = expandedIds.has(activity.id);
  const hasDetails = Boolean(activity.details || activity.metadata);
  const reduced = useReducedMotion();

  return (
    <div {...rest} data-slot="ai-agent-activity-item" className={cn("flex gap-3", className)}>
      <div className="flex w-5 shrink-0 flex-col items-center">
        <span
          className={cn(
            "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full",
            ACTIVITY_STATUS_CIRCLE[activity.status],
          )}
        >
          <ActivityStatusGlyph status={activity.status} />
        </span>
        {!isLast && <span aria-hidden="true" className="my-1 w-px flex-1 bg-border/80" />}
      </div>
      <div className={cn("min-w-0 flex-1", !isLast && (compact ? "pb-3" : "pb-4"))}>
        <ItemContentShell
          activity={activity}
          hasDetails={hasDetails}
          expanded={expanded}
          showTypeBadge={showTypeBadge}
          labels={labels}
          formatValue={formatValue}
          onToggle={() => toggleExpand(activity)}
        />
        <ActivityDetailsDrawer
          open={expanded}
          details={activity.details}
          metadata={activity.metadata}
          reduced={reduced}
          labels={labels}
        />
      </div>
    </div>
  );
};

export const AiAgentActivityTimeline = ({ className, ...rest }: AiAgentActivityTimelineProps) => {
  const { activities, dataStatus, statusProps, variant, compact, collapsed, labels } =
    useAiAgentActivity();
  const reduced = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {!collapsed && (
        <motion.div
          key="activity-timeline"
          initial={reduced ? false : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
          transition={reduced ? { duration: 0 } : ACTIVITY_COLLAPSE_TRANSITION}
          className="overflow-hidden"
        >
          <DataState
            status={dataStatus}
            error={statusProps.error}
            onRetry={statusProps.onRetry}
            loadingState={statusProps.loadingState}
            emptyState={statusProps.emptyState}
            errorState={statusProps.errorState}
            labels={labels}
            skeletonRows={3}
          >
            <div
              {...rest}
              data-slot="ai-agent-activity-timeline"
              className={cn(
                "flex flex-col",
                variant === "ghost" ? "px-1 pt-2 pb-1" : compact ? "px-3.5 py-3" : "px-4 py-3.5",
                className,
              )}
            >
              {activities.map((item, idx) => (
                <AiAgentActivityItem
                  key={item.id}
                  activity={item}
                  isLast={idx === activities.length - 1}
                />
              ))}
            </div>
          </DataState>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export function AiAgentActivity<TSource = AiAgentActivityData>(
  props: AiAgentActivityProps<TSource>,
) {
  const value = useActivityController(props);

  return (
    <ActivityCtx.Provider value={value}>
      <div
        {...nativeActivityDivProps(props)}
        aria-busy={value.dataStatus === "loading" || undefined}
        data-slot="ai-agent-activity"
        data-variant={value.variant}
        data-status={value.dataStatus}
        className={cn(
          "w-full overflow-hidden font-sans text-card-foreground",
          ACTIVITY_SHELL_VARIANT[value.variant],
          props.className,
        )}
      >
        {props.children ?? (
          <>
            <AiAgentActivityHeader title={props.title} agentName={props.agentName} />
            <AiAgentActivityTimeline />
          </>
        )}
      </div>
    </ActivityCtx.Provider>
  );
}
