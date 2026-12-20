// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** PlanUsageMeter：套餐额度与 AI 积分仪表卡，支持多周期切换、堆叠分类条、每日柱状趋势、计划限额告警与自适应 CTA。 */

import { cn } from "@/lib/utils";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import { type ComponentProps, useEffect, useId, useMemo, useRef, useState } from "react";

export const pumRoot = [
  "group/pum @container/pum box-border grid grid-cols-1 min-w-0 w-full max-w-[29rem] overflow-hidden font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-xl bg-card shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1 data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_4px_16px_rgba(0,0,0,0.08)]",
].join(" ");

export const pumBody = [
  "grid grid-cols-1 min-w-0 gap-4 bg-card p-4",
  "group-data-[surface=classic]/pum:rounded-2xl group-data-[surface=classic]/pum:border group-data-[surface=classic]/pum:border-border/75 group-data-[surface=classic]/pum:shadow-2xs",
].join(" ");

export const pumSwitchWrap = [
  "m-0 inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-muted/70 p-0.5 border-0",
  "group-data-[surface=classic]/pum:rounded-full group-data-[surface=classic]/pum:bg-muted group-data-[surface=classic]/pum:p-0.5",
].join(" ");

export const pumSwitchBtn = [
  "relative cursor-pointer rounded-md border-0 bg-transparent px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground",
  "data-[active=true]:text-foreground",
  "group-data-[surface=classic]/pum:rounded-full",
].join(" ");

export const pumFooter = [
  "flex flex-wrap items-center justify-between gap-2 border-t border-border/70 px-4 py-3 text-xs",
  "group-data-[surface=classic]/pum:border-t-0 group-data-[surface=classic]/pum:px-3 group-data-[surface=classic]/pum:py-2",
].join(" ");

export const pumCtaOk = [
  "inline-flex h-8 cursor-pointer items-center rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-accent",
  "group-data-[surface=classic]/pum:rounded-full",
].join(" ");

export const pumCtaUrgent = [
  "inline-flex h-8 cursor-pointer items-center rounded-lg border border-transparent bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90",
  "group-data-[surface=classic]/pum:rounded-full",
].join(" ");
export type PlanUsageMeterSurface = "clean" | "classic";

export type PlanUsageState = "ok" | "warn" | "limit";

export interface PlanUsageCategory {
  label: string;
  value: number;
  color?: string;
}

export interface PlanUsageLimit {
  label: string;
  used: number;
  /** 省略或传 null 表示无上限（展示 ∞ 斜纹轨道） */
  total?: number | null;
  unit?: string;
  decimals?: number;
}

export interface PlanUsagePeriod {
  id: string;
  label: string;
}

export interface PlanUsageDay {
  label: string;
  /** 未来日期传 null 显示为平底存根 */
  value: number | null;
}

export interface PlanUsageMeterProps extends Omit<ComponentProps<"article">, "title"> {
  total: number;
  used: PlanUsageCategory[];
  limits?: PlanUsageLimit[];
  periods?: PlanUsagePeriod[];
  period?: string;
  defaultPeriod?: string;
  onPeriodChange?: (id: string) => void;
  resetAt?: Date | string | number;
  daily?: PlanUsageDay[];
  onUpgrade?: (state: PlanUsageState) => void;
  title?: string;
  plan?: string;
  unit?: string;
  warnAt?: number;
  upgradeLabel?: string;
  topUpLabel?: string;
  surface?: PlanUsageMeterSurface;
}
function dayBarStyleClass(isFuture: boolean, active: boolean, dimmed: boolean): string {
  if (isFuture) return "cursor-default bg-border/60";
  if (active) return "cursor-pointer bg-(--ui-trail)";
  if (dimmed) return "cursor-pointer bg-muted-foreground/20 opacity-60";
  return "cursor-pointer bg-muted-foreground/28 hover:bg-(--ui-trail)/85";
}

interface DayBarProps {
  day: PlanUsageDay;
  idx: number;
  max: number;
  unit: string;
  active: boolean;
  dimmed: boolean;
  reducedMotion: boolean;
  onHover: (day: PlanUsageDay) => void;
}

const SparklineDayBar = ({
  day,
  idx,
  max,
  unit,
  active,
  dimmed,
  reducedMotion,
  onHover,
}: DayBarProps) => {
  const isFuture = day.value === null;
  const heightPct = isFuture ? 7 : Math.max(14, (day.value! / max) * 100);
  const skipAnim = reducedMotion || isFuture;
  return (
    <motion.button
      type="button"
      disabled={isFuture}
      aria-label={
        isFuture ? `${day.label} 尚无数据` : `${day.label} ${formatMeterInt(day.value!)} ${unit}`
      }
      initial={skipAnim ? false : { scaleY: 0 }}
      animate={{ scaleY: 1 }}
      transition={
        skipAnim
          ? { duration: 0 }
          : { duration: 0.48, delay: Math.min(0.4, idx * 0.016), ease: [0.22, 1, 0.36, 1] }
      }
      onMouseEnter={() => !isFuture && onHover(day)}
      onFocus={() => !isFuture && onHover(day)}
      style={{ height: `${heightPct}%`, transformOrigin: "bottom" }}
      className={cn(
        "flex-1 rounded-[2px] border-0 p-0 transition-all",
        dayBarStyleClass(isFuture, active, dimmed),
      )}
    />
  );
};

const SparklineCaption = ({
  hoveredDay,
  avg,
  unit,
}: {
  hoveredDay: PlanUsageDay | null;
  avg: number;
  unit: string;
}) => (
  <div className="flex items-center justify-between gap-2 text-[11px]">
    <span className="font-medium tracking-[0.04em] uppercase text-muted-foreground">每日趋势</span>
    <span className="text-muted-foreground">
      {hoveredDay && hoveredDay.value !== null ? (
        <>
          <strong className="font-medium text-foreground">{hoveredDay.label}</strong> ·{" "}
          {formatMeterInt(hoveredDay.value)} {unit}
        </>
      ) : (
        <>
          日均 <strong className="font-medium text-foreground">{formatMeterInt(avg)}</strong> / 天
        </>
      )}
    </span>
  </div>
);

const UsageDailySparkline = ({
  daily,
  unit,
  hoveredDay,
  reducedMotion,
  onHoverDay,
}: {
  daily?: readonly PlanUsageDay[];
  unit: string;
  hoveredDay: PlanUsageDay | null;
  reducedMotion: boolean;
  onHoverDay: (day: PlanUsageDay | null) => void;
}) => {
  if (!daily || daily.length === 0) return null;
  const max = Math.max(1, ...daily.map((d) => d.value ?? 0));
  const avg = computeDailyAverage(daily);
  const hasHover = Boolean(hoveredDay && hoveredDay.value !== null);

  return (
    <div
      className="grid grid-cols-1 min-w-0 gap-2 border-t border-border/70 pt-3"
      onMouseLeave={() => onHoverDay(null)}
    >
      <SparklineCaption hoveredDay={hoveredDay} avg={avg} unit={unit} />
      <div className="flex h-8 items-end gap-[2px]">
        {daily.map((day, idx) => (
          <SparklineDayBar
            key={`${daily.length}-${day.label}-${idx}`}
            day={day}
            idx={idx}
            max={max}
            unit={unit}
            active={hoveredDay?.label === day.label}
            dimmed={hasHover && hoveredDay?.label !== day.label}
            reducedMotion={reducedMotion}
            onHover={onHoverDay}
          />
        ))}
      </div>
    </div>
  );
};

function resolveLimitBarColor(state: PlanUsageState, surface: PlanUsageMeterSurface): string {
  if (state === "limit") return "var(--ui-destructive)";
  if (state === "warn") return "var(--ui-context-tools)";
  return surface === "classic" ? "var(--ui-foreground)" : "var(--ui-trail)";
}

const LimitProgressBar = ({
  infinite,
  ratio,
  barColor,
}: {
  infinite: boolean;
  ratio: number;
  barColor: string;
}) => {
  if (infinite) {
    return (
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-45deg, var(--ui-border) 0 3px, transparent 3px 7px)",
        }}
        className="h-1.5 w-full rounded-full bg-muted/40"
      />
    );
  }
  return (
    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <span
        style={{ width: `${Math.min(100, ratio * 100)}%`, backgroundColor: barColor }}
        className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-300"
      />
    </div>
  );
};

const LimitCardItem = ({
  lim,
  warnAt,
  surface,
}: {
  lim: PlanUsageLimit;
  warnAt: number;
  surface: PlanUsageMeterSurface;
}) => {
  const infinite = lim.total === undefined || lim.total === null;
  const ratio = !infinite && lim.total! > 0 ? lim.used / lim.total! : 0;
  const st = infinite ? "ok" : computeUsageState(ratio, warnAt);
  const barColor = resolveLimitBarColor(st, surface);
  const dec = lim.decimals ?? 0;
  const totalText = infinite
    ? "∞"
    : `${formatMeterInt(lim.total!, dec)}${lim.unit ? ` ${lim.unit}` : ""}`;

  return (
    <div className="grid min-w-0 gap-1">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className="truncate">{lim.label}</span>
        {st !== "ok" && (
          <span
            title={st === "limit" ? "已达上限" : "接近上限"}
            style={{ backgroundColor: barColor }}
            className="size-1.5 shrink-0 rounded-full"
          />
        )}
      </div>
      <p className="m-0 text-xs tabular-nums">
        <strong className="font-semibold text-foreground">{formatMeterInt(lim.used, dec)}</strong>
        <span className="text-muted-foreground"> / {totalText}</span>
      </p>
      <LimitProgressBar infinite={infinite} ratio={ratio} barColor={barColor} />
    </div>
  );
};

const UsageLimitsGrid = ({
  limits,
  warnAt,
  surface,
}: {
  limits?: readonly PlanUsageLimit[];
  warnAt: number;
  surface: PlanUsageMeterSurface;
}) => {
  if (!limits || limits.length === 0) return null;
  return (
    <div className="grid grid-cols-1 gap-3 border-t border-border/70 pt-3 @min-[24rem]/pum:grid-cols-3">
      {limits.map((lim) => (
        <LimitCardItem key={lim.label} lim={lim} warnAt={warnAt} surface={surface} />
      ))}
    </div>
  );
};
const CLEAN_SHADES = [
  "var(--ui-trail)",
  "color-mix(in srgb, var(--ui-trail) 70%, var(--ui-card))",
  "color-mix(in srgb, var(--ui-trail) 46%, var(--ui-card))",
  "color-mix(in srgb, var(--ui-trail) 26%, var(--ui-card))",
];

const CLASSIC_SHADES = [
  "var(--ui-trail)",
  "color-mix(in srgb, var(--ui-trail) 68%, var(--ui-card))",
  "color-mix(in srgb, var(--ui-trail) 44%, var(--ui-card))",
  "color-mix(in srgb, var(--ui-foreground) 34%, var(--ui-card))",
];

interface NormalizedUsageCategory {
  label: string;
  value: number;
  shareOfUsed: number;
  shareOfTotal: number;
  color: string;
}

export function formatMeterInt(value: number, decimals = 0): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function computeUsageState(ratio: number, warnAt: number): PlanUsageState {
  if (ratio >= 1) return "limit";
  if (ratio >= warnAt) return "warn";
  return "ok";
}

export function normalizeUsageCategories(
  used: readonly PlanUsageCategory[],
  total: number,
  surface: PlanUsageMeterSurface,
): { items: NormalizedUsageCategory[]; usedSum: number; pct: number } {
  const palette = surface === "classic" ? CLASSIC_SHADES : CLEAN_SHADES;
  const positive = used.filter((u) => u.value > 0);
  const usedSum = positive.reduce((acc, u) => acc + u.value, 0);
  const safeTotal = Math.max(1, total);
  const items: NormalizedUsageCategory[] = positive.map((item, idx) => ({
    label: item.label,
    value: item.value,
    shareOfUsed: usedSum > 0 ? Math.round((item.value / usedSum) * 100) : 0,
    shareOfTotal: Math.min(100, (item.value / safeTotal) * 100),
    color: item.color ?? palette[idx % palette.length]!,
  }));
  return { items, usedSum, pct: Math.min(100, Math.round((usedSum / safeTotal) * 100)) };
}

export function computeDailyAverage(daily: readonly PlanUsageDay[] | undefined): number {
  if (!daily) return 0;
  const valid = daily.filter((d): d is { label: string; value: number } => d.value !== null);
  if (valid.length === 0) return 0;
  return Math.round(valid.reduce((acc, d) => acc + d.value, 0) / valid.length);
}

export function formatResetLabel(
  resetAt?: Date | string | number,
): { short: string; full: string } | null {
  if (resetAt === undefined) return null;
  const date = resetAt instanceof Date ? resetAt : new Date(resetAt);
  if (Number.isNaN(date.getTime())) return null;
  const diffDays = Math.max(0, Math.ceil((date.getTime() - Date.now()) / 86_400_000));
  const short = diffDays === 0 ? "今日重置" : `${diffDays} 天后重置`;
  const full = `重置日期：${date.getMonth() + 1} 月 ${date.getDate()} 日`;
  return { short, full };
}
const PCT_BADGE_CLASSES: Record<PlanUsageState, string> = {
  ok: "bg-muted text-foreground group-data-[surface=classic]/pum:bg-transparent group-data-[surface=classic]/pum:px-0",
  warn: "bg-(--ui-context-tools)/20 text-foreground",
  limit: "bg-destructive text-destructive-foreground",
};

function useTweenMeterNumber(target: number, reducedMotion: boolean): number {
  const [val, setVal] = useState(target);
  const prevRef = useRef(target);
  useEffect(() => {
    const from = prevRef.current;
    prevRef.current = target;
    if (reducedMotion || Math.abs(target - from) < 1e-4) {
      setVal(target);
      return;
    }
    const ctrl = animate(from, target, {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setVal(latest),
    });
    return () => ctrl.stop();
  }, [target, reducedMotion]);
  return val;
}

const PeriodSwitchGroup = ({
  periods,
  activePeriod,
  layoutId,
  reducedMotion,
  onSelectPeriod,
}: {
  periods: readonly PlanUsagePeriod[];
  activePeriod: string;
  layoutId: string;
  reducedMotion: boolean;
  onSelectPeriod: (id: string) => void;
}) => (
  <fieldset aria-label="统计周期" className={pumSwitchWrap}>
    {periods.map((p) => {
      const active = p.id === activePeriod;
      return (
        <button
          key={p.id}
          type="button"
          aria-pressed={active}
          data-active={active}
          onClick={() => onSelectPeriod(p.id)}
          className={pumSwitchBtn}
        >
          {active && (
            <motion.span
              layoutId={reducedMotion ? undefined : layoutId}
              transition={
                reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 36 }
              }
              className="absolute inset-0 rounded-md bg-card shadow-2xs group-data-[surface=classic]/pum:rounded-full"
            />
          )}
          <span className="relative z-10">{p.label}</span>
        </button>
      );
    })}
  </fieldset>
);

const UsageMeterHeader = ({
  title,
  plan,
  resetInfo,
  periods,
  activePeriod,
  layoutId,
  reducedMotion,
  onSelectPeriod,
}: {
  title: string;
  plan?: string;
  resetInfo: { short: string; full: string } | null;
  periods?: readonly PlanUsagePeriod[];
  activePeriod: string;
  layoutId: string;
  reducedMotion: boolean;
  onSelectPeriod: (id: string) => void;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-2">
    <div className="min-w-0">
      <p className="m-0 truncate text-sm font-semibold text-foreground">{title}</p>
      {(plan || resetInfo) && (
        <p title={resetInfo?.full} className="m-0 mt-0.5 truncate text-xs text-muted-foreground">
          {[plan, resetInfo?.short].filter(Boolean).join(" · ")}
        </p>
      )}
    </div>
    {periods && periods.length > 0 && (
      <PeriodSwitchGroup
        periods={periods}
        activePeriod={activePeriod}
        layoutId={layoutId}
        reducedMotion={reducedMotion}
        onSelectPeriod={onSelectPeriod}
      />
    )}
  </div>
);

const CategoryLegendList = ({
  items,
  activeCat,
  onHoverCat,
}: {
  items: readonly NormalizedUsageCategory[];
  activeCat: string | null;
  onHoverCat: (label: string | null) => void;
}) => (
  <ul className="m-0 grid list-none gap-1 p-0">
    {items.map((item) => (
      <li key={item.label}>
        <button
          type="button"
          onMouseEnter={() => onHoverCat(item.label)}
          onFocus={() => onHoverCat(item.label)}
          className={cn(
            "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border-0 bg-transparent px-1 py-0.5 text-xs transition-opacity",
            activeCat && activeCat !== item.label && "opacity-40",
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              style={{ backgroundColor: item.color }}
              className="size-2 shrink-0 rounded-[2px]"
            />
            <span className="truncate text-foreground">{item.label}</span>
          </span>{" "}
          <span className="flex shrink-0 items-center gap-3 tabular-nums">
            <strong className="font-medium text-foreground">{formatMeterInt(item.value)}</strong>{" "}
            <span className="w-8 text-right text-muted-foreground">{item.shareOfUsed}%</span>
          </span>
        </button>
      </li>
    ))}
  </ul>
);

interface StackedMeterProps {
  items: readonly NormalizedUsageCategory[];
  usedSum: number;
  total: number;
  pct: number;
  unit: string;
  state: PlanUsageState;
  activeCat: string | null;
  onHoverCat: (label: string | null) => void;
  reducedMotion: boolean;
}

const UsageStackedMeter = (p: StackedMeterProps) => {
  const shownUsed = useTweenMeterNumber(p.usedSum, p.reducedMotion);
  const shownPct = useTweenMeterNumber(p.pct, p.reducedMotion);
  return (
    <div className="grid grid-cols-1 min-w-0 gap-2.5" onMouseLeave={() => p.onHoverCat(null)}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="m-0 flex flex-wrap items-baseline gap-1.5">
          <strong className="text-2xl leading-none font-semibold tracking-tight text-foreground">
            {formatMeterInt(Math.round(shownUsed))}
          </strong>
          <span className="text-xs text-muted-foreground">
            / {formatMeterInt(p.total)} {p.unit}
          </span>
        </p>
        <span
          data-slot="usage-meter-pct"
          data-state={p.state}
          className={cn(
            "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium",
            PCT_BADGE_CLASSES[p.state],
          )}
        >
          {p.state !== "ok" && (
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 rounded-full",
                p.state === "warn" ? "bg-(--ui-context-tools)" : "bg-current",
              )}
            />
          )}
          <span>{Math.round(shownPct)}%</span>
        </span>
      </div>
      <StackedBarTrack
        items={p.items}
        unit={p.unit}
        activeCat={p.activeCat}
        onHoverCat={p.onHoverCat}
        reducedMotion={p.reducedMotion}
      />
      <CategoryLegendList items={p.items} activeCat={p.activeCat} onHoverCat={p.onHoverCat} />
    </div>
  );
};

const UsageMeterFooter = ({
  remaining,
  unit,
  state,
  upgradeLabel,
  topUpLabel,
  reducedMotion,
  onUpgrade,
}: {
  remaining: number;
  unit: string;
  state: PlanUsageState;
  upgradeLabel: string;
  topUpLabel: string;
  reducedMotion: boolean;
  onUpgrade?: (state: PlanUsageState) => void;
}) => {
  const shownRemaining = useTweenMeterNumber(remaining, reducedMotion);
  return (
    <div className={pumFooter}>
      <span
        className={cn(
          "inline-flex items-center gap-1.5",
          state === "limit" ? "font-medium text-destructive" : "text-muted-foreground",
        )}
      >
        {state === "limit" && (
          <span aria-hidden="true" className="size-1.5 rounded-full bg-destructive" />
        )}
        <span>
          {state === "limit"
            ? "已达上限"
            : `剩余 ${formatMeterInt(Math.round(shownRemaining))} ${unit}`}
        </span>
      </span>
      {onUpgrade && (
        <button
          type="button"
          onClick={() => onUpgrade(state)}
          className={state === "ok" ? pumCtaOk : pumCtaUrgent}
        >
          {state === "ok" ? upgradeLabel : topUpLabel}
        </button>
      )}
    </div>
  );
};
function findSegmentCenterPct(items: readonly NormalizedUsageCategory[], label: string): number {
  let offset = 0;
  for (const item of items) {
    if (item.label === label) return Math.max(18, Math.min(82, offset + item.shareOfTotal / 2));
    offset += item.shareOfTotal;
  }
  return 50;
}

const StackedBarTooltip = ({
  hovered,
  centerPct,
  unit,
  reducedMotion,
}: {
  hovered: NormalizedUsageCategory;
  centerPct: number;
  unit: string;
  reducedMotion: boolean;
}) => (
  <motion.div
    data-slot="usage-meter-tooltip"
    initial={reducedMotion ? false : { opacity: 0, y: 4 }}
    animate={{ opacity: 1, y: 0, left: `${centerPct}%` }}
    exit={reducedMotion ? undefined : { opacity: 0, y: 4 }}
    transition={reducedMotion ? { duration: 0 } : { duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
    className="pointer-events-none absolute -top-12 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-border/80 bg-popover px-2.5 py-1.5 text-[11px] text-popover-foreground shadow-md"
  >
    <div className="flex items-center gap-1.5 font-medium text-foreground">
      <span
        aria-hidden="true"
        style={{ backgroundColor: hovered.color }}
        className="size-1.5 rounded-full"
      />
      <span>{hovered.label}</span>
    </div>
    <div className="text-muted-foreground tabular-nums">
      {formatMeterInt(hovered.value)} {unit} · {hovered.shareOfUsed}%
    </div>
  </motion.div>
);

interface StackedBarTrackProps {
  items: readonly NormalizedUsageCategory[];
  unit: string;
  activeCat: string | null;
  onHoverCat: (label: string | null) => void;
  reducedMotion: boolean;
}

const StackedBarTrack = ({
  items,
  unit,
  activeCat,
  onHoverCat,
  reducedMotion,
}: StackedBarTrackProps) => {
  const hovered = items.find((i) => i.label === activeCat);
  const centerPct = hovered ? findSegmentCenterPct(items, hovered.label) : 50;
  return (
    <div className="relative">
      <div className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-muted group-data-[surface=classic]/pum:h-2.5">
        {items.map((item) => (
          <motion.button
            key={item.label}
            type="button"
            aria-label={`${item.label} ${formatMeterInt(item.value)} ${unit} (${item.shareOfUsed}%)`}
            initial={false}
            animate={{ width: `${item.shareOfTotal}%` }}
            transition={
              reducedMotion ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
            }
            onMouseEnter={() => onHoverCat(item.label)}
            onFocus={() => onHoverCat(item.label)}
            style={{
              backgroundColor: item.color,
              opacity: activeCat && activeCat !== item.label ? 0.35 : 1,
            }}
            className="h-full cursor-pointer border-0 p-0 transition-opacity first:rounded-l-full last:rounded-r-full"
          />
        ))}
      </div>
      <AnimatePresence>
        {hovered && (
          <StackedBarTooltip
            hovered={hovered}
            centerPct={centerPct}
            unit={unit}
            reducedMotion={reducedMotion}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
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
