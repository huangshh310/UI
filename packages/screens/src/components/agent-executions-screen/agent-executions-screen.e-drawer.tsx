"use client";

/**
 * AgentExecutionsScreen 右侧详情抽屉壳体与操作条（批准、重试、追踪关注）。
 */
import { Bell, BellRing, RefreshCw, ShieldCheck, X } from "lucide-react";
import { useId } from "react";
import {
  getExecutionStatusLabel,
  resolveEffectiveExecutionStatus,
} from "./agent-executions-screen.a-model.js";
import {
  DrawerContextBlocks,
  DrawerMetricsGrid,
  DrawerStagesSection,
} from "./agent-executions-screen.d-drawer.js";
import type {
  AgentExecutionRun,
  AgentExecutionsScreenLabels,
  AgentExecutionStatus,
} from "./agent-executions-screen.types.js";
import {
  agentExecutionsStatusBadgeVariants,
  executionsFollowedButtonClass,
  executionsPrimaryButtonClass,
  executionsScrollAreaClass,
  executionsSecondaryButtonClass,
} from "./agent-executions-screen.variants.js";

export interface ExecutionsDetailDrawerProps {
  regionLabel: string;
  run: AgentExecutionRun;
  isApproved: boolean;
  isRetried: boolean;
  isFollowed: boolean;
  labels: AgentExecutionsScreenLabels;
  formatValue?: (value: number) => string;
  onApprove: (run: AgentExecutionRun) => void;
  onRetry: (run: AgentExecutionRun) => void;
  onToggleFollow: (run: AgentExecutionRun, nextFollowing: boolean) => void;
  onClose: () => void;
}

const DrawerHeaderBar = ({
  headingId,
  run,
  effectiveStatus,
  labels,
  onClose,
}: {
  headingId: string;
  run: AgentExecutionRun;
  effectiveStatus: AgentExecutionStatus;
  labels: AgentExecutionsScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex min-h-10 shrink-0 items-start justify-between gap-2 border-b border-border/60 bg-card px-4 py-2.5">
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-muted-foreground">{labels.drawerTitle}</span>
        <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
          {run.id}
        </span>
        <span className={agentExecutionsStatusBadgeVariants({ status: effectiveStatus })}>
          {getExecutionStatusLabel(effectiveStatus, labels)}
        </span>
      </div>
      <h2 id={headingId} className="m-0 mt-1 text-xs font-semibold text-foreground">
        {run.title}
      </h2>
      <p className="mt-0.5 mb-0 text-[11px] text-muted-foreground">
        {run.agentName}
        {run.agentRole ? ` · ${run.agentRole}` : ""}
        {run.workflowName ? ` · ${run.workflowName}` : ""}
      </p>
    </div>
    <button
      type="button"
      aria-label={labels.closeDrawerLabel}
      onClick={onClose}
      className={executionsSecondaryButtonClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

const DrawerFollowButton = ({
  run,
  isFollowed,
  labels,
  onToggleFollow,
}: Pick<ExecutionsDetailDrawerProps, "run" | "isFollowed" | "labels" | "onToggleFollow">) => (
  <button
    type="button"
    aria-pressed={isFollowed}
    onClick={() => onToggleFollow(run, !isFollowed)}
    className={isFollowed ? executionsFollowedButtonClass : executionsSecondaryButtonClass}
  >
    {isFollowed ? (
      <BellRing className="size-3.5" aria-hidden="true" />
    ) : (
      <Bell className="size-3.5" aria-hidden="true" />
    )}
    {isFollowed ? labels.unfollowRunAction : labels.followRunAction}
  </button>
);

const DrawerActionBar = (
  props: Pick<
    ExecutionsDetailDrawerProps,
    | "run"
    | "isApproved"
    | "isRetried"
    | "isFollowed"
    | "labels"
    | "onApprove"
    | "onRetry"
    | "onToggleFollow"
  > & { canApprove: boolean },
) => (
  <div data-slot="agent-executions-drawer-actions" className="flex flex-wrap items-center gap-2">
    {props.canApprove && (
      <button
        type="button"
        disabled={props.isApproved}
        onClick={() => props.onApprove(props.run)}
        className={executionsPrimaryButtonClass}
      >
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        {props.isApproved ? props.labels.approvedTag : props.labels.approveRunAction}
      </button>
    )}
    <button
      type="button"
      onClick={() => props.onRetry(props.run)}
      className={props.canApprove ? executionsSecondaryButtonClass : executionsPrimaryButtonClass}
    >
      <RefreshCw className="size-3.5" aria-hidden="true" />
      {props.isRetried ? props.labels.retriedTag : props.labels.retryRunAction}
    </button>
    <DrawerFollowButton
      run={props.run}
      isFollowed={props.isFollowed}
      labels={props.labels}
      onToggleFollow={props.onToggleFollow}
    />
  </div>
);

const DrawerScrollBody = (props: Omit<ExecutionsDetailDrawerProps, "regionLabel" | "onClose">) => {
  const canApprove = Boolean(props.run.pendingApproval) || props.run.status === "awaiting_approval";
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={executionsScrollAreaClass}
    >
      <div className="flex flex-col gap-3 p-4">
        <DrawerActionBar
          run={props.run}
          canApprove={canApprove}
          isApproved={props.isApproved}
          isRetried={props.isRetried}
          isFollowed={props.isFollowed}
          labels={props.labels}
          onApprove={props.onApprove}
          onRetry={props.onRetry}
          onToggleFollow={props.onToggleFollow}
        />
        <DrawerMetricsGrid run={props.run} labels={props.labels} formatValue={props.formatValue} />
        <DrawerContextBlocks run={props.run} isApproved={props.isApproved} labels={props.labels} />
        <DrawerStagesSection
          stages={props.run.stages}
          labels={props.labels}
          formatValue={props.formatValue}
        />
      </div>
    </div>
  );
};

export const ExecutionsDetailDrawer = (props: ExecutionsDetailDrawerProps) => {
  const headingId = useId();
  const effectiveStatus = resolveEffectiveExecutionStatus(
    props.run,
    props.isApproved ? [props.run.id] : [],
    props.isRetried ? [props.run.id] : [],
  );

  return (
    <aside
      aria-label={props.regionLabel}
      aria-labelledby={headingId}
      data-slot="agent-executions-drawer"
      className="flex min-h-0 flex-col border-t border-border/60 bg-card @[900px]:border-t-0 @[900px]:border-l"
    >
      <DrawerHeaderBar
        headingId={headingId}
        run={props.run}
        effectiveStatus={effectiveStatus}
        labels={props.labels}
        onClose={props.onClose}
      />
      <DrawerScrollBody
        run={props.run}
        isApproved={props.isApproved}
        isRetried={props.isRetried}
        isFollowed={props.isFollowed}
        labels={props.labels}
        formatValue={props.formatValue}
        onApprove={props.onApprove}
        onRetry={props.onRetry}
        onToggleFollow={props.onToggleFollow}
      />
    </aside>
  );
};
