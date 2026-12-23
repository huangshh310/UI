"use client";

/**
 * AiChatConnectionScreen 单步诊断检查行部件（嵌入统一细边 Checks 卡片内）。
 */
import { cn } from "@matt-ui/utils";
import { AlertTriangle, Check, Minus, RefreshCw, Wrench } from "lucide-react";
import {
  formatConnectionNumber,
  type ResolvedConnectionCheck,
} from "./ai-chat-connection-screen.a-model.js";
import type {
  AiChatConnectionLabels,
  AiConnectionCheckStatus,
  AiConnectionRepairAction,
} from "./ai-chat-connection-screen.types.js";
import {
  connectionCompactButtonClass,
  connectionStepIndexVariants,
} from "./ai-chat-connection-screen.variants.js";

const CheckStatusGlyph = ({ status }: { status: AiConnectionCheckStatus }) => {
  if (status === "passed") return <Check className="size-3.5" aria-hidden="true" />;
  if (status === "failed" || status === "warning") {
    return <AlertTriangle className="size-3.5" aria-hidden="true" />;
  }
  return <Minus className="size-3.5" aria-hidden="true" />;
};

const CheckRowActions = (p: {
  check: ResolvedConnectionCheck;
  inlineRepairs: readonly AiConnectionRepairAction[];
  appliedRepairSet: ReadonlySet<string>;
  labels: AiChatConnectionLabels;
  onApplyRepair: (repairId: string) => void;
  onRetestCheck: (checkId: string) => void;
}) => (
  <div className="flex shrink-0 items-center gap-1.5">
    {p.inlineRepairs.map((repair) => {
      const applied = p.appliedRepairSet.has(repair.id);
      return (
        <button
          key={repair.id}
          type="button"
          disabled={applied}
          aria-label={`${p.labels.applyRepair}：${repair.title}`}
          onClick={() => p.onApplyRepair(repair.id)}
          className={connectionCompactButtonClass}
        >
          <Wrench className="size-3" aria-hidden="true" />
          {applied ? p.labels.repairApplied : p.labels.applyRepair}
        </button>
      );
    })}
    <button
      type="button"
      aria-label={`${p.labels.retestCheck}：${p.check.title}`}
      onClick={() => p.onRetestCheck(p.check.id)}
      className={connectionCompactButtonClass}
    >
      <RefreshCw className="size-3" aria-hidden="true" />
      {p.labels.retestCheck}
    </button>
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

const CheckRowLead = (p: {
  check: ResolvedConnectionCheck;
  selected: boolean;
  subtitle?: string;
  onSelectCheck: (checkId: string) => void;
}) => {
  const isError = p.check.effectiveStatus === "failed";
  return (
    <button
      type="button"
      aria-pressed={p.selected}
      onClick={() => p.onSelectCheck(p.check.id)}
      className="box-border flex min-w-0 flex-1 cursor-pointer appearance-none items-start gap-2.5 border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className={connectionStepIndexVariants({ tone: p.check.effectiveStatus })}>
        <CheckStatusGlyph status={p.check.effectiveStatus} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[12.5px] font-medium text-foreground">
          {p.check.title}
        </span>
        {p.subtitle && (
          <span
            className={cn(
              "mt-0.5 block truncate text-[11px]",
              isError || p.check.needsRetest ? "text-warning" : "text-muted-foreground",
              p.check.needsRetest && "font-medium",
            )}
          >
            {p.subtitle}
          </span>
        )}
      </span>
    </button>
  );
};

export const ConnectionCheckCard = (p: ConnectionCheckCardProps) => {
  const subtitle = p.check.needsRetest
    ? p.labels.retestRequiredHint
    : (p.check.detail ?? p.check.description);

  return (
    <li
      data-slot="connection-check-item"
      data-check-id={p.check.id}
      data-status={p.check.effectiveStatus}
      className={cn(
        "flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors duration-(--ui-duration-fast)",
        p.selected ? "bg-secondary/45" : "bg-transparent hover:bg-secondary/25",
      )}
    >
      <CheckRowLead
        check={p.check}
        selected={p.selected}
        subtitle={subtitle}
        onSelectCheck={p.onSelectCheck}
      />
      <div className="flex shrink-0 items-center gap-2">
        {p.check.latencyMs !== undefined && (
          <span className="hidden font-mono text-[11px] text-muted-foreground tabular-nums @[520px]:inline">
            {p.labels.latencyUnit(formatConnectionNumber(p.check.latencyMs, p.formatValue))}
          </span>
        )}
        <CheckRowActions
          check={p.check}
          inlineRepairs={p.inlineRepairs}
          appliedRepairSet={p.appliedRepairSet}
          labels={p.labels}
          onApplyRepair={p.onApplyRepair}
          onRetestCheck={p.onRetestCheck}
        />
      </div>
    </li>
  );
};
