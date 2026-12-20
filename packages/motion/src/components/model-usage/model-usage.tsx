"use client";

/** ModelUsage：按模型厂商堆叠展示 Token、费用与请求数占比，悬停联动查看模型明细与任务分布。 */
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useId, useMemo, useState } from "react";
import { aggregateTaskShares, buildCompanyBars, computeDeltaPercent } from "./model-usage.model.js";
import { DEFAULT_TASK_KINDS, UsageHeader, UsageStackedChart } from "./model-usage.parts.js";
import { UsageTasksGrid } from "./model-usage.tasks.js";
import type { ModelUsageProps, UsageMetric } from "./model-usage.types.js";
import { muRoot } from "./model-usage.variants.js";

const DEFAULT_METRICS: UsageMetric[] = ["tokens", "cost", "requests"];

function stripModelUsageProps(props: ModelUsageProps) {
  const {
    companies: _co,
    metrics: _m,
    defaultMetric: _dm,
    metric: _mt,
    onMetricChange: _om,
    title: _t,
    previous: _p,
    since: _s,
    kinds: _k,
    surface: _sf,
    ariaLabel: _a,
    className: _c,
    ...rest
  } = props;
  return rest;
}

function useModelUsageData(props: ModelUsageProps, metrics: UsageMetric[]) {
  const [innerMetric, setInnerMetric] = useState<UsageMetric>(
    props.defaultMetric ?? metrics[0] ?? "tokens",
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const currentMetric = props.metric ?? innerMetric;
  const mergedKinds = useMemo(() => ({ ...DEFAULT_TASK_KINDS, ...props.kinds }), [props.kinds]);
  const { bars, grandTotal, ceiling } = useMemo(
    () => buildCompanyBars(props.companies, currentMetric),
    [props.companies, currentMetric],
  );
  const deltaPct = useMemo(
    () => computeDeltaPercent(grandTotal, props.previous, currentMetric),
    [grandTotal, props.previous, currentMetric],
  );
  const tasks = useMemo(
    () => aggregateTaskShares(props.companies, currentMetric, activeId, Object.keys(mergedKinds)),
    [props.companies, currentMetric, activeId, mergedKinds],
  );
  const activeCompany = props.companies.find((c) => c.id === activeId) ?? null;
  const activeName = activeCompany?.name ?? null;
  const activeLogo = activeCompany?.logo;
  const handleMetricChange = (next: UsageMetric) => {
    if (props.metric === undefined) setInnerMetric(next);
    props.onMetricChange?.(next);
  };
  return {
    currentMetric,
    activeId,
    setActiveId,
    mergedKinds,
    bars,
    grandTotal,
    ceiling,
    deltaPct,
    tasks,
    activeName,
    activeLogo,
    handleMetricChange,
  };
}

export function ModelUsage(props: ModelUsageProps) {
  const metrics = props.metrics ?? DEFAULT_METRICS;
  const surface = props.surface ?? "clean";
  const reducedMotion = Boolean(useReducedMotion());
  const layoutId = `mu-pill-${useId()}`;
  const s = useModelUsageData(props, metrics);

  return (
    <article
      aria-label={props.ariaLabel ?? "模型用量统计"}
      data-slot="model-usage"
      data-surface={surface}
      className={cn(muRoot, props.className)}
      {...stripModelUsageProps(props)}
    >
      <UsageHeader
        title={props.title ?? "本周"}
        grandTotal={s.grandTotal}
        metric={s.currentMetric}
        deltaPct={s.deltaPct}
        since={props.since}
        metrics={metrics}
        onMetricChange={s.handleMetricChange}
        layoutId={layoutId}
        reducedMotion={reducedMotion}
      />
      <UsageStackedChart
        bars={s.bars}
        ceiling={s.ceiling}
        metric={s.currentMetric}
        activeId={s.activeId}
        onActiveChange={s.setActiveId}
        reducedMotion={reducedMotion}
      />
      <UsageTasksGrid
        tasks={s.tasks}
        kinds={s.mergedKinds}
        activeCompanyName={s.activeName}
        activeCompanyLogo={s.activeLogo}
        reducedMotion={reducedMotion}
      />
    </article>
  );
}
