"use client";

/** PlanUsageMeter：套餐额度与 AI 积分仪表卡，支持多周期切换、堆叠分类条、每日柱状趋势、计划限额告警与自适应 CTA。 */
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useId, useMemo, useState } from "react";
import { UsageDailySparkline, UsageLimitsGrid } from "./plan-usage-meter.extras.js";
import {
  computeUsageState,
  formatResetLabel,
  normalizeUsageCategories,
} from "./plan-usage-meter.model.js";
import { UsageMeterFooter, UsageMeterHeader, UsageStackedMeter } from "./plan-usage-meter.parts.js";
import type { PlanUsageDay, PlanUsageMeterProps } from "./plan-usage-meter.types.js";
import { pumBody, pumRoot } from "./plan-usage-meter.variants.js";

function stripPlanUsageProps(props: PlanUsageMeterProps) {
  const {
    total: _to,
    used: _u,
    limits: _li,
    periods: _pr,
    period: _p,
    defaultPeriod: _dp,
    onPeriodChange: _op,
    resetAt: _ra,
    daily: _da,
    onUpgrade: _ou,
    title: _ti,
    plan: _pl,
    unit: _un,
    warnAt: _wa,
    upgradeLabel: _ul,
    topUpLabel: _tl,
    surface: _sf,
    className: _c,
    ...rest
  } = props;
  return rest;
}

function resolveMeterDefaults({
  surface = "clean",
  unit = "积分",
  warnAt = 0.8,
  title = "套餐用量",
  upgradeLabel = "升级套餐",
  topUpLabel = "补充额度",
}: PlanUsageMeterProps) {
  return { surface, unit, warnAt, title, upgradeLabel, topUpLabel };
}

function usePlanUsageState(props: PlanUsageMeterProps) {
  const cfg = resolveMeterDefaults(props);
  const [innerPeriod, setInnerPeriod] = useState(
    props.defaultPeriod ?? props.periods?.[0]?.id ?? "",
  );
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<PlanUsageDay | null>(null);
  const { items, usedSum, pct } = useMemo(
    () => normalizeUsageCategories(props.used, props.total, cfg.surface),
    [props.used, props.total, cfg.surface],
  );
  const state = computeUsageState(props.total > 0 ? usedSum / props.total : 0, cfg.warnAt);
  const resetInfo = useMemo(() => formatResetLabel(props.resetAt), [props.resetAt]);
  const handlePeriod = (id: string) => {
    if (props.period === undefined) setInnerPeriod(id);
    props.onPeriodChange?.(id);
  };
  return {
    cfg,
    innerPeriod,
    activeCat,
    setActiveCat,
    hoveredDay,
    setHoveredDay,
    items,
    usedSum,
    pct,
    state,
    resetInfo,
    handlePeriod,
  };
}

function UsageMeterBody({
  props,
  s,
  layoutId,
  reducedMotion,
}: {
  props: PlanUsageMeterProps;
  s: ReturnType<typeof usePlanUsageState>;
  layoutId: string;
  reducedMotion: boolean;
}) {
  return (
    <div className={pumBody}>
      <UsageMeterHeader
        title={s.cfg.title}
        plan={props.plan}
        resetInfo={s.resetInfo}
        periods={props.periods}
        activePeriod={props.period ?? s.innerPeriod}
        layoutId={layoutId}
        reducedMotion={reducedMotion}
        onSelectPeriod={s.handlePeriod}
      />
      <UsageStackedMeter
        items={s.items}
        usedSum={s.usedSum}
        total={props.total}
        pct={s.pct}
        unit={s.cfg.unit}
        state={s.state}
        activeCat={s.activeCat}
        onHoverCat={s.setActiveCat}
        reducedMotion={reducedMotion}
      />
      <UsageDailySparkline
        daily={props.daily}
        unit={s.cfg.unit}
        hoveredDay={s.hoveredDay}
        reducedMotion={reducedMotion}
        onHoverDay={s.setHoveredDay}
      />
      <UsageLimitsGrid limits={props.limits} warnAt={s.cfg.warnAt} surface={s.cfg.surface} />
    </div>
  );
}

export function PlanUsageMeter(props: PlanUsageMeterProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const layoutId = `pum-pill-${useId()}`;
  const s = usePlanUsageState(props);
  return (
    <article
      aria-label={s.cfg.title}
      data-slot="plan-usage-meter"
      data-surface={s.cfg.surface}
      data-state={s.state}
      className={cn(pumRoot, props.className)}
      {...stripPlanUsageProps(props)}
    >
      <UsageMeterBody props={props} s={s} layoutId={layoutId} reducedMotion={reducedMotion} />
      <UsageMeterFooter
        remaining={Math.max(0, props.total - s.usedSum)}
        unit={s.cfg.unit}
        state={s.state}
        upgradeLabel={s.cfg.upgradeLabel}
        topUpLabel={s.cfg.topUpLabel}
        reducedMotion={reducedMotion}
        onUpgrade={props.onUpgrade}
      />
    </article>
  );
}
