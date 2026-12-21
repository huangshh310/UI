"use client";

import { useId } from "react";
import type { CategoryTotals, ComputedRunModel } from "./run-trace.model.js";
import type {
  RunTraceCategory,
  RunTraceData,
  RunTraceLabels,
  RunTraceView,
} from "./run-trace.types.js";
import { rtrViewTab, rtrViewTabs } from "./run-trace.variants.js";

const CATEGORIES: readonly RunTraceCategory[] = ["waiting", "thinking", "tool", "retry"];

const CATEGORY_SWATCH: Record<RunTraceCategory, string> = {
  waiting: "var(--ui-warning)",
  thinking: "var(--ui-trail)",
  tool: "var(--ui-muted-foreground)",
  retry: "var(--ui-destructive)",
};

function resolveCategoryName(
  cat: RunTraceCategory,
  labels: RunTraceLabels,
  waitingLabel: string,
): string {
  if (cat === "waiting") return waitingLabel;
  if (cat === "thinking") return labels.thinking;
  if (cat === "tool") return labels.tools;
  return labels.retries;
}

/** 顶部元信息与 Story / Steps 视图切换器 */
export function RunTraceHeader({
  data,
  model,
  view,
  currency,
  labels,
  formatCost,
  formatTokens,
  onViewChange,
}: {
  data: RunTraceData;
  model: ComputedRunModel;
  view: RunTraceView;
  currency: string;
  labels: RunTraceLabels;
  formatCost: (amount: number, currency: string) => string;
  formatTokens: (tokens: number) => string;
  onViewChange: (next: RunTraceView) => void;
}) {
  const meta = [data.title.toUpperCase(), data.runId.toUpperCase()];
  if (model.totalCost > 0) meta.push(formatCost(model.totalCost, currency));
  if (model.totalTokens > 0) meta.push(formatTokens(model.totalTokens));

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="min-w-0 truncate font-mono text-[11px] tracking-[0.04em] text-muted-foreground">
        {meta.join(" · ")}
      </p>
      <div role="tablist" aria-label={labels.viewSwitcher} className={rtrViewTabs}>
        <button
          type="button"
          role="tab"
          aria-selected={view === "story"}
          onClick={() => onViewChange("story")}
          className={rtrViewTab}
        >
          {labels.storyTab}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "steps"}
          onClick={() => onViewChange("steps")}
          className={rtrViewTab}
        >
          {labels.stepsTab}
        </button>
      </div>
    </div>
  );
}

/** 动态双色叙事主标题 */
export function RunTraceHeadline({
  data,
  model,
  waitingLabel,
  labels,
  formatDuration,
}: {
  data: RunTraceData;
  model: ComputedRunModel;
  waitingLabel: string;
  labels: RunTraceLabels;
  formatDuration: (ms: number) => string;
}) {
  if (data.headline) {
    return (
      <h3 className="mt-2 text-[18px] font-semibold tracking-[-0.02em] text-foreground">
        {data.headline}
      </h3>
    );
  }
  const share =
    model.dominantRatio >= 0.58 ? "most" : model.dominantRatio >= 0.36 ? "half" : "part";
  let lead = `${formatDuration(model.totalMs)}，`;
  let tail = labels.dominantShare(share, model.dominantCategory, waitingLabel);

  if (data.status === "waiting") {
    lead = labels.waitingHeadline(waitingLabel);
    tail = labels.pausedSoFar(formatDuration(model.totals.waiting));
  } else if (data.status === "failed") {
    lead = labels.failedHeadline(formatDuration(model.totalMs));
    tail = model.failedSpan ? labels.failedAtStep(model.failedSpan.story) : "";
  } else if (data.status === "running") {
    lead = labels.runningHeadline(formatDuration(model.playheadMs ?? model.totalMs));
  }

  return (
    <h3
      data-slot="run-trace-headline"
      className="mt-2 truncate text-[17px] leading-snug font-semibold tracking-[-0.02em] text-foreground"
    >
      <span>{lead}</span>
      {tail && <span className="font-normal text-muted-foreground">{tail}</span>}
    </h3>
  );
}

function TexturePatternDefs({ uid }: { uid: string }) {
  return (
    <defs>
      <pattern
        id={`${uid}-waiting`}
        width="7"
        height="7"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <rect width="7" height="7" fill="var(--ui-warning)" fillOpacity="0.14" />
        <line
          x1="0"
          y1="0"
          x2="0"
          y2="7"
          stroke="var(--ui-warning)"
          strokeWidth="2.2"
          strokeOpacity="0.82"
        />
      </pattern>
      {(["thinking", "tool", "retry"] as const).map((cat) => (
        <pattern key={cat} id={`${uid}-${cat}`} width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill={CATEGORY_SWATCH[cat]} fillOpacity="0.16" />
          <circle cx="1.5" cy="1.8" r="0.95" fill={CATEGORY_SWATCH[cat]} fillOpacity="0.72" />
          <circle cx="5.4" cy="2.6" r="0.8" fill={CATEGORY_SWATCH[cat]} fillOpacity="0.52" />
          <circle cx="3.2" cy="5.8" r="0.9" fill={CATEGORY_SWATCH[cat]} fillOpacity="0.65" />
          <circle cx="6.8" cy="6.4" r="0.75" fill={CATEGORY_SWATCH[cat]} fillOpacity="0.45" />
        </pattern>
      ))}
    </defs>
  );
}

function buildSummarySlices(
  totals: CategoryTotals,
  totalMs: number,
): { cat: RunTraceCategory; x: number; width: number }[] {
  const sum = CATEGORIES.reduce((acc, c) => acc + totals[c], 0);
  const denom = Math.max(1, Math.max(totalMs, sum));
  const result: { cat: RunTraceCategory; x: number; width: number }[] = [];
  let cursor = 0;
  for (const cat of CATEGORIES) {
    if (totals[cat] <= 0) continue;
    const width = (totals[cat] / denom) * 100;
    result.push({ cat, x: cursor, width });
    cursor += width;
  }
  return result;
}

interface SummaryBarProps {
  totals: CategoryTotals;
  totalMs: number;
  waitingLabel: string;
  labels: RunTraceLabels;
  formatDuration: (ms: number) => string;
}

/** 聚合耗时分布纹理条与图例 */
export function RunTraceSummaryBar({
  totals,
  totalMs,
  waitingLabel,
  labels,
  formatDuration,
}: SummaryBarProps) {
  const uid = useId();
  const slices = buildSummarySlices(totals, totalMs);

  return (
    <div className="mt-3">
      <svg
        aria-hidden="true"
        data-slot="run-trace-summary-bar"
        viewBox="0 0 100 14"
        preserveAspectRatio="none"
        className="block h-3.5 w-full overflow-hidden rounded-[5px] bg-muted/85 dark:bg-white/8"
      >
        <TexturePatternDefs uid={uid} />
        {slices.map((s) => (
          <rect
            key={s.cat}
            x={s.x}
            y={0}
            width={Math.max(0.6, s.width)}
            height={14}
            fill={`url(#${uid}-${s.cat})`}
          />
        ))}
      </svg>

      <div
        data-slot="run-trace-legend"
        className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs"
      >
        {slices.map((s) => (
          <span key={s.cat} className="inline-flex items-center gap-1.5 text-foreground">
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-[2px]"
              style={{ backgroundColor: CATEGORY_SWATCH[s.cat] }}
            />
            <span>{resolveCategoryName(s.cat, labels, waitingLabel)}</span>
            <span className="font-mono text-muted-foreground">{formatDuration(totals[s.cat])}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
