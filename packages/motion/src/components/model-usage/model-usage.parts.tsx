"use client";

import { cn } from "@matt-ui/utils";
import { BarChart3, Code2, FlaskConical, Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { KeyboardEvent } from "react";
import { formatUsageMetric, METRIC_LABELS, type EvaluatedCompanyBar } from "./model-usage.model.js";
import { UsagePopoverCard } from "./model-usage.tasks.js";
import type { UsageMetric, UsageTaskKindConfig } from "./model-usage.types.js";
import { muDeltaBadge, muSwitchBtn, muSwitchWrap } from "./model-usage.variants.js";

export const DEFAULT_TASK_KINDS: Record<string, UsageTaskKindConfig> = {
  search: { label: "检索", color: "var(--ui-destructive)", icon: <Search className="size-3" /> },
  analyze: {
    label: "分析",
    color: "var(--ui-context-tools)",
    icon: <BarChart3 className="size-3" />,
  },
  code: { label: "编码", color: "var(--ui-context-summary)", icon: <Code2 className="size-3" /> },
  test: { label: "测试", color: "var(--ui-trail)", icon: <FlaskConical className="size-3" /> },
};

const UsageMetricSwitch = ({
  metrics,
  metric,
  onMetricChange,
  layoutId,
  reducedMotion,
}: {
  metrics: readonly UsageMetric[];
  metric: UsageMetric;
  onMetricChange: (m: UsageMetric) => void;
  layoutId: string;
  reducedMotion: boolean;
}) => {
  if (metrics.length <= 1) return null;
  return (
    <fieldset aria-label="统计维度" className={`m-0 border-0 ${muSwitchWrap}`}>
      {metrics.map((m) => {
        const active = m === metric;
        return (
          <button
            key={m}
            type="button"
            aria-pressed={active}
            data-active={active}
            onClick={() => onMetricChange(m)}
            className={muSwitchBtn}
          >
            {active && (
              <motion.span
                layoutId={reducedMotion ? undefined : layoutId}
                transition={
                  reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 36 }
                }
                className="absolute inset-0 rounded-md bg-card shadow-2xs group-data-[surface=classic]/mu:rounded-full"
              />
            )}
            <span className="relative z-10">{METRIC_LABELS[m]}</span>
          </button>
        );
      })}
    </fieldset>
  );
};

const RollingValue = ({
  text,
  reducedMotion,
  className,
}: {
  text: string;
  reducedMotion: boolean;
  className?: string;
}) => (
  <span className={cn("relative inline-flex overflow-hidden align-baseline", className)}>
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={text}
        initial={reducedMotion ? false : { y: "75%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={reducedMotion ? undefined : { y: "-75%", opacity: 0 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
        className="inline-block"
      >
        {text}
      </motion.span>
    </AnimatePresence>
  </span>
);

export const UsageHeader = (props: {
  title: string;
  grandTotal: number;
  metric: UsageMetric;
  deltaPct: number | null;
  since?: string;
  metrics: readonly UsageMetric[];
  onMetricChange: (m: UsageMetric) => void;
  layoutId: string;
  reducedMotion: boolean;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2.5">
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-muted-foreground">{props.title}</span>
      <RollingValue
        text={formatUsageMetric(props.grandTotal, props.metric)}
        reducedMotion={props.reducedMotion}
        className="text-base font-semibold text-foreground"
      />
      {props.deltaPct !== null && (
        <span
          className={cn(
            muDeltaBadge,
            "gap-1",
            props.deltaPct >= 0
              ? "bg-success/14 text-success dark:bg-success/18"
              : "bg-destructive/12 text-destructive",
          )}
        >
          <RollingValue
            text={props.deltaPct >= 0 ? `+${props.deltaPct}%` : `${props.deltaPct}%`}
            reducedMotion={props.reducedMotion}
          />
          {props.since && <span>{props.since}</span>}
        </span>
      )}
    </div>
    <UsageMetricSwitch
      metrics={props.metrics}
      metric={props.metric}
      onMetricChange={props.onMetricChange}
      layoutId={props.layoutId}
      reducedMotion={props.reducedMotion}
    />
  </div>
);

interface UsageColumnProps {
  bar: EvaluatedCompanyBar;
  ceiling: number;
  metric: UsageMetric;
  colIndex: number;
  isDimmed: boolean;
  onActivate: () => void;
  onKeyDown: (e: KeyboardEvent) => void;
  reducedMotion: boolean;
}

const UsageCompanyColumn = (p: UsageColumnProps) => {
  const totalPct = Math.min(100, (p.bar.total / p.ceiling) * 100);
  return (
    <button
      type="button"
      onMouseEnter={p.onActivate}
      onFocus={p.onActivate}
      onKeyDown={p.onKeyDown}
      className={cn(
        "group relative flex h-full cursor-pointer flex-col items-center justify-end gap-1 border-0 bg-transparent p-0 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        p.isDimmed && "opacity-35",
      )}
    >
      <RollingValue
        text={formatUsageMetric(p.bar.total, p.metric)}
        reducedMotion={p.reducedMotion}
        className="text-[11px] font-medium text-foreground"
      />{" "}
      <motion.span
        initial={p.reducedMotion ? false : { height: 0 }}
        animate={{ height: `${Math.max(4, totalPct)}%` }}
        transition={
          p.reducedMotion
            ? { duration: 0 }
            : { duration: 0.45, delay: p.colIndex * 0.05, ease: [0.22, 1, 0.36, 1] }
        }
        className="flex w-full max-w-12 flex-col-reverse gap-[2px] overflow-hidden rounded-t-md"
      >
        {p.bar.segments.map((seg) => (
          <span
            key={seg.model.id}
            style={{
              height: `${p.bar.total > 0 ? (seg.value / p.bar.total) * 100 : 0}%`,
              backgroundColor: seg.shadeColor,
            }}
            className="w-full rounded-[3px]"
          />
        ))}
      </motion.span>
      <span className="absolute -bottom-6 flex items-center gap-1 whitespace-nowrap text-xs font-medium text-foreground">
        {p.bar.company.logo}
        <span className="max-w-20 truncate">{p.bar.company.name}</span>
      </span>
    </button>
  );
};

function nextColumnIndex(key: string, idx: number, total: number): number {
  if (key === "ArrowRight") return (idx + 1) % total;
  if (key === "ArrowLeft") return (idx - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return -1;
}

interface UsageChartProps {
  bars: readonly EvaluatedCompanyBar[];
  ceiling: number;
  metric: UsageMetric;
  activeId: string | null;
  onActiveChange: (id: string | null) => void;
  reducedMotion: boolean;
}

const UsageChartColumns = ({
  p,
  ticks,
  onKey,
}: {
  p: UsageChartProps;
  ticks: number[];
  onKey: (event: KeyboardEvent, idx: number) => void;
}) => (
  <div className="relative flex h-44 flex-col">
    <div className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between">
      {ticks.map((val) => (
        <span key={val} className="h-px w-full bg-border/60" />
      ))}
    </div>
    <div className="relative z-10 grid flex-1 grid-cols-4 items-end gap-3 px-2 pt-4 pb-6">
      {p.bars.map((bar, idx) => (
        <UsageCompanyColumn
          key={bar.company.id}
          bar={bar}
          ceiling={p.ceiling}
          metric={p.metric}
          colIndex={idx}
          isDimmed={p.activeId !== null && p.activeId !== bar.company.id}
          onActivate={() => p.onActiveChange(bar.company.id)}
          onKeyDown={(e) => onKey(e, idx)}
          reducedMotion={p.reducedMotion}
        />
      ))}
    </div>
  </div>
);

export const UsageStackedChart = (p: UsageChartProps) => {
  const ticks = [p.ceiling, p.ceiling / 2, 0];
  const activeIdx = p.bars.findIndex((b) => b.company.id === p.activeId);
  const activeBar = activeIdx >= 0 ? p.bars[activeIdx] : undefined;

  const handleKey = (event: KeyboardEvent, idx: number) => {
    if (event.key === "Escape") return p.onActiveChange(null);
    const next = nextColumnIndex(event.key, idx, p.bars.length);
    if (next < 0) return;
    event.preventDefault();
    p.onActiveChange(p.bars[next]?.company.id ?? null);
  };

  return (
    <div
      className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-2 pt-2"
      onMouseLeave={() => p.onActiveChange(null)}
    >
      <div className="flex h-44 flex-col justify-between pb-6 text-right text-[11px] text-muted-foreground">
        {ticks.map((val) => (
          <span key={val}>{formatUsageMetric(val, p.metric)}</span>
        ))}
      </div>
      <UsageChartColumns p={p} ticks={ticks} onKey={handleKey} />
      <AnimatePresence>
        {activeBar && (
          <UsagePopoverCard
            key={activeBar.company.id}
            bar={activeBar}
            metric={p.metric}
            alignRight={activeIdx >= p.bars.length / 2}
            reducedMotion={p.reducedMotion}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
