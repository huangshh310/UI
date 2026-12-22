"use client";

/**
 * AiChatConnectionScreen 单步诊断检查卡片部件。
 */
import { cn } from "@matt-ui/utils";
import { AlertCircle, CheckCircle2, Clock, RefreshCw, Wrench, XCircle } from "lucide-react";
import {
  formatConnectionNumber,
  getConnectionStatusLabel,
  type ResolvedConnectionCheck,
} from "./ai-chat-connection-screen.a-model.js";
import type {
  AiChatConnectionLabels,
  AiConnectionCheckStatus,
  AiConnectionRepairAction,
} from "./ai-chat-connection-screen.types.js";
import {
  aiChatConnectionStatusVariants,
  connectionCompactButtonClass,
  connectionStepIndexVariants,
} from "./ai-chat-connection-screen.variants.js";

const CheckStatusIcon = ({ status }: { status: AiConnectionCheckStatus }) => {
  if (status === "passed")
    return <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />;
  if (status === "failed")
    return <XCircle className="size-3.5 text-destructive" aria-hidden="true" />;
  if (status === "warning")
    return <AlertCircle className="size-3.5 text-warning" aria-hidden="true" />;
  return <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />;
};

interface CheckCardActionsProps {
  check: ResolvedConnectionCheck;
  inlineRepairs: readonly AiConnectionRepairAction[];
  appliedRepairSet: ReadonlySet<string>;
  labels: AiChatConnectionLabels;
  onApplyRepair: (repairId: string) => void;
  onRetestCheck: (checkId: string) => void;
}

const CheckCardActions = ({
  check,
  inlineRepairs,
  appliedRepairSet,
  labels,
  onApplyRepair,
  onRetestCheck,
}: CheckCardActionsProps) => (
  <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
    {inlineRepairs.map((repair) => {
      const applied = appliedRepairSet.has(repair.id);
      return (
        <button
          key={repair.id}
          type="button"
          disabled={applied}
          aria-label={`${labels.applyRepair}：${repair.title}`}
          onClick={() => onApplyRepair(repair.id)}
          className={connectionCompactButtonClass}
        >
          <Wrench className="size-3.5" aria-hidden="true" />
          {applied ? labels.repairApplied : labels.applyRepair}
        </button>
      );
    })}
    <button
      type="button"
      aria-label={`${labels.retestCheck}：${check.title}`}
      onClick={() => onRetestCheck(check.id)}
      className={connectionCompactButtonClass}
    >
      <RefreshCw className="size-3.5" aria-hidden="true" />
      {labels.retestCheck}
    </button>
  </div>
);

interface ConnectionCheckHeaderProps {
  check: ResolvedConnectionCheck;
  selected: boolean;
  labels: AiChatConnectionLabels;
  formatValue?: (value: number) => string;
  onSelectCheck: (checkId: string) => void;
}

const ConnectionCheckHeader = ({
  check,
  selected,
  labels,
  formatValue,
  onSelectCheck,
}: ConnectionCheckHeaderProps) => (
  <div className="flex items-start justify-between gap-2">
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelectCheck(check.id)}
      className="box-border flex min-w-0 flex-1 cursor-pointer appearance-none items-start gap-2.5 border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className={connectionStepIndexVariants({ tone: check.effectiveStatus })}>
        {formatConnectionNumber(check.stepNumber, formatValue)}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-semibold text-foreground">
          {check.title}
        </span>
        {check.description && (
          <span className="mt-0.5 block text-xs text-muted-foreground">{check.description}</span>
        )}
      </span>
    </button>
    <div className="flex shrink-0 items-center gap-1.5">
      {check.latencyMs !== undefined && (
        <span className="font-mono text-[11px] text-muted-foreground">
          {labels.latencyUnit(formatConnectionNumber(check.latencyMs, formatValue))}
        </span>
      )}
      <span className={aiChatConnectionStatusVariants({ tone: check.effectiveStatus })}>
        <CheckStatusIcon status={check.effectiveStatus} />
        {getConnectionStatusLabel(check.effectiveStatus, labels)}
      </span>
    </div>
  </div>
);

export interface ConnectionCheckCardProps {
  check: ResolvedConnectionCheck;
  selected: boolean;
  inlineRepairs: readonly AiConnectionRepairAction[];
  appliedRepairSet: ReadonlySet<string>;
  labels: AiChatConnectionLabels;
  formatValue?: (value: number) => string;
  onSelectCheck: (checkId: string) => void;
  onApplyRepair: (repairId: string) => void;
  onRetestCheck: (checkId: string) => void;
}

export const ConnectionCheckCard = ({
  check,
  selected,
  inlineRepairs,
  appliedRepairSet,
  labels,
  formatValue,
  onSelectCheck,
  onApplyRepair,
  onRetestCheck,
}: ConnectionCheckCardProps) => (
  <li
    data-slot="connection-check-item"
    data-check-id={check.id}
    data-status={check.effectiveStatus}
    className={cn(
      "rounded-xl border bg-card p-3 transition-colors duration-(--ui-duration-fast)",
      selected ? "border-ring/50 bg-secondary/45" : "border-border",
    )}
  >
    <ConnectionCheckHeader
      check={check}
      selected={selected}
      labels={labels}
      formatValue={formatValue}
      onSelectCheck={onSelectCheck}
    />
    {check.detail && (
      <p
        className={cn(
          "m-0 mt-2 rounded-lg border border-border bg-background px-2.5 py-1.5 font-mono text-[11px]",
          check.effectiveStatus === "failed" ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {check.detail}
      </p>
    )}
    {check.needsRetest && (
      <p className="m-0 mt-2 text-xs font-medium text-warning">{labels.retestRequiredHint}</p>
    )}
    <CheckCardActions
      check={check}
      inlineRepairs={inlineRepairs}
      appliedRepairSet={appliedRepairSet}
      labels={labels}
      onApplyRepair={onApplyRepair}
      onRetestCheck={onRetestCheck}
    />
  </li>
);
