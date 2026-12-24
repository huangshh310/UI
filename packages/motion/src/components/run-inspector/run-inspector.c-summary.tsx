import { cn } from "@matt-ui/utils";
import type { ReactNode } from "react";
import { formatRiDuration, formatRiTokens, type RunMetricTotals } from "./run-inspector.a-model.js";
import { RiTitleSparkle } from "./run-inspector.b-icons.js";
import type { RunInspectorLabels, RunInspectorSurface } from "./run-inspector.types.js";
import { riSummaryCardClass } from "./run-inspector.variants.js";

export function RunInspectorTitleBar({
  title,
  agentCount,
  runningCount,
  totalCost,
  labels,
}: {
  title: ReactNode;
  agentCount: number;
  runningCount: number;
  totalCost: string;
  labels: RunInspectorLabels;
}) {
  return (
    <div className="mx-auto mb-3.5 flex w-full max-w-[680px] flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <RiTitleSparkle />
        <h2 className="m-0 truncate text-[13px] leading-5 font-medium text-foreground">{title}</h2>
      </div>
      <div
        aria-live="polite"
        className="flex shrink-0 items-center gap-2.5 text-xs leading-4 tabular-nums"
      >
        <span className="text-muted-foreground">{labels.agentsCount(agentCount)}</span>
        {runningCount > 0 ? (
          <span className="font-medium text-signal">{labels.runningCount(runningCount)}</span>
        ) : null}
        <span className="font-medium text-foreground">{totalCost}</span>
      </div>
    </div>
  );
}

export function RunInspectorSummaryCard({
  scopeLabel,
  totals,
  surface,
  formatCost,
  labels,
}: {
  scopeLabel: string;
  totals: RunMetricTotals;
  surface: RunInspectorSurface;
  formatCost: (amount: number) => string;
  labels: RunInspectorLabels;
}) {
  const entries: readonly { key: string; dt: string; dd: string; bad?: boolean }[] = [
    { key: "duration", dt: labels.durationLabel, dd: formatRiDuration(totals.durationMs) },
    { key: "cost", dt: labels.costLabel, dd: formatCost(totals.cost) },
    { key: "tokens", dt: labels.tokensLabel, dd: formatRiTokens(totals.tokens) },
    { key: "model", dt: labels.modelCallsLabel, dd: String(totals.modelCalls) },
    { key: "tool", dt: labels.toolCallsLabel, dd: String(totals.toolCalls) },
    { key: "errors", dt: labels.errorsLabel, dd: String(totals.errors), bad: totals.errors > 0 },
  ];

  return (
    <div data-ri-summary="" aria-label={scopeLabel} className={riSummaryCardClass(surface)}>
      <dl className="m-0 grid grid-cols-3 gap-x-6 gap-y-3 @[640px]/ri:grid-cols-6">
        {entries.map((item) => (
          <div key={item.key} className="flex min-w-0 flex-col gap-0.5">
            <dt className="m-0 truncate text-[11px] leading-4 text-muted-foreground">{item.dt}</dt>
            <dd
              data-ri-metric={item.key}
              data-bad={item.bad ? "true" : undefined}
              className={cn(
                "m-0 truncate text-[13px] leading-5 font-medium tabular-nums",
                item.bad ? "text-destructive" : "text-foreground",
              )}
            >
              {item.dd}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
