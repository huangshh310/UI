"use client";

/**
 * 示例：data 直接传入后端扁平跨度列表，adapter 还原为跨度树；
 * 同时以 labels、formatCost 与 formatDuration 切换为英文界面。
 */
import { TraceWaterfall } from "@matt-ui/ui";
import { OTEL_SPANS, toTraceWaterfall } from "./data";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 3,
});

export default function TraceWaterfallAdapterDemo() {
  return (
    <TraceWaterfall
      className="max-w-2xl"
      data={OTEL_SPANS}
      adapter={toTraceWaterfall}
      formatCost={(cost) => usd.format(cost)}
      formatDuration={(ms) => `${(ms / 1000).toFixed(1)} s`}
      labels={{
        title: "Support triage run",
        spanCount: (count) => `${count} spans`,
        agent: "Agent",
        tool: "Tool",
        running: "Running",
        done: "Done",
        failed: "Failed",
        statDuration: "Duration",
        statCost: "Cost",
        statLlmCalls: "LLM calls",
        statToolCalls: "Tool calls",
        statErrors: "Errors",
        axisSpan: "Span",
        axisCost: "Cost",
        slowest: "Slowest",
        expandChildren: (name) => `Expand ${name}`,
        collapseChildren: (name) => `Collapse ${name}`,
        detailModel: "Model",
        detailCost: "Cost",
        detailNote: "Note",
        tokensInOut: (tokensIn, tokensOut) => `${tokensIn} in / ${tokensOut} out`,
      }}
    />
  );
}
