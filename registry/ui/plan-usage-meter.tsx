// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * PlanUsageMeter：套餐额度与分类用量仪表卡。数据由使用者提供（data，可经 adapter 从自有接口数据转换），
 * 组件负责渲染周期切换、堆叠分类条、每日趋势、附属限额、加载 / 空 / 错误状态与行动按钮回调。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { RotateCw } from "lucide-react";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const pumRoot = [
  "group/pum @container/pum box-border grid grid-cols-1 min-w-0 w-full max-w-[29rem] overflow-hidden font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "data-[size=sm]:max-w-[22rem] data-[size=sm]:text-xs data-[size=lg]:max-w-[36rem]",
  "rounded-xl bg-card shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1 data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_4px_16px_rgba(0,0,0,0.08)]",
].join(" ");

export const pumBody = [
  "grid grid-cols-1 min-w-0 gap-4 bg-card p-4 group-data-[size=sm]/pum:gap-3 group-data-[size=sm]/pum:p-3 group-data-[size=lg]/pum:p-5",
  "group-data-[surface=classic]/pum:rounded-2xl group-data-[surface=classic]/pum:border group-data-[surface=classic]/pum:border-border/75 group-data-[surface=classic]/pum:shadow-2xs",
].join(" ");

export const pumUsedValue =
  "text-2xl leading-none font-semibold tracking-tight text-foreground group-data-[size=sm]/pum:text-xl group-data-[size=lg]/pum:text-3xl";

export const pumSwitchWrap = [
  "m-0 inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-muted/70 p-0.5 border-0",
  "group-data-[surface=classic]/pum:rounded-full group-data-[surface=classic]/pum:bg-muted group-data-[surface=classic]/pum:p-0.5",
].join(" ");

export const pumSwitchBtn = [
  "relative cursor-pointer rounded-md border-0 bg-transparent px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground",
  "data-[active=true]:text-foreground",
  "group-data-[surface=classic]/pum:rounded-full",
].join(" ");

export const pumIconBtn = [
  "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors",
  "hover:bg-muted hover:text-foreground disabled:cursor-default disabled:opacity-60",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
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
/** 视觉表面：clean 为单层卡片，classic 为外层托盘包裹内卡 */
export type PlanUsageMeterSurface = "clean" | "classic";

/** 尺寸：控制最大宽度、内边距与主数字字号 */
export type PlanUsageMeterSize = "sm" | "md" | "lg";

/** 用量状态：按已用比例与 warnAt 推导 */
export type PlanUsageState = "ok" | "warn" | "limit";

export interface PlanUsageCategory {
  /** 稳定标识；省略时以 label 作为渲染 key */
  id?: string;
  label: string;
  value: number;
  /** 分段颜色；省略时依次取 palette */
  color?: string;
}

export interface PlanUsageLimit {
  id?: string;
  label: string;
  used: number;
  /** 省略或传 null 表示无上限（展示斜纹轨道） */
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

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface PlanUsageData {
  /** 套餐总额度 */
  total: number;
  /** 按业务分类的已用量 */
  categories: PlanUsageCategory[];
  /** 每日用量，提供时渲染趋势柱 */
  daily?: PlanUsageDay[];
  /** 附属资源限额，提供时渲染限额卡 */
  limits?: PlanUsageLimit[];
  /** 额度重置时间 */
  resetAt?: Date | string | number;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface PlanUsageMeterLabels extends DataStateLabels {
  periodGroup: string;
  refresh: string;
  dailyTrend: string;
  dailyAverage: (value: string) => string;
  dayValue: (label: string, value: string, unit: string) => string;
  dayNoData: (label: string) => string;
  remaining: (value: string, unit: string) => string;
  limitReached: string;
  nearLimit: string;
  unlimited: string;
  upgrade: string;
  topUp: string;
  resetToday: string;
  resetIn: (days: number) => string;
  resetDate: (date: Date) => string;
}

export interface PlanUsageMeterBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 卡片标题 */
  title?: ReactNode;
  /** 标题下方的套餐名称 */
  plan?: ReactNode;
  /** 用量单位，例如「次调用」「积分」 */
  unit?: string;
  /** 统计周期选项，提供时渲染周期切换 */
  periods?: PlanUsagePeriod[];
  /** 受控的当前周期 */
  period?: string;
  /** 非受控的初始周期 */
  defaultPeriod?: string;
  onPeriodChange?: (id: string) => void;
  /** 进入预警状态的已用比例，0~1 */
  warnAt?: number;
  surface?: PlanUsageMeterSurface;
  size?: PlanUsageMeterSize;
  /** 分类未指定 color 时依次使用的颜色 */
  palette?: readonly string[];
  /** 覆盖数值格式化 */
  formatValue?: (value: number, decimals: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<PlanUsageMeterLabels>;
  /** 底部行动按钮：正常态为升级，预警与超限态为补充额度；未提供时不渲染按钮 */
  onUpgrade?: (state: PlanUsageState) => void;
  /** 提供时标题栏渲染刷新按钮；加载态自动禁用 */
  onRefresh?: () => void;
  /** 点击分类图例时触发 */
  onCategorySelect?: (category: PlanUsageCategory) => void;
  /** 点击每日趋势柱时触发 */
  onDaySelect?: (day: PlanUsageDay) => void;
}

export type PlanUsageMeterProps<TSource = PlanUsageData> = PlanUsageMeterBaseProps &
  DataSourceProps<PlanUsageData, TSource>;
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
  active: boolean;
  dimmed: boolean;
  view: MeterView;
  onHover: (day: PlanUsageDay) => void;
  onSelect?: (day: PlanUsageDay) => void;
}

const SparklineDayBar = ({
  day,
  idx,
  max,
  active,
  dimmed,
  view,
  onHover,
  onSelect,
}: DayBarProps) => {
  const value = day.value;
  const skipAnim = view.reducedMotion || value === null;
  return (
    <motion.button
      type="button"
      disabled={value === null}
      aria-label={
        value === null
          ? view.labels.dayNoData(day.label)
          : view.labels.dayValue(day.label, view.format(value, 0), view.unit)
      }
      initial={skipAnim ? false : { scaleY: 0 }}
      animate={{ scaleY: 1 }}
      transition={
        skipAnim
          ? { duration: 0 }
          : { duration: 0.48, delay: Math.min(0.4, idx * 0.016), ease: [0.22, 1, 0.36, 1] }
      }
      onMouseEnter={() => value !== null && onHover(day)}
      onFocus={() => value !== null && onHover(day)}
      onClick={() => onSelect?.(day)}
      style={{
        height: `${value === null ? 7 : Math.max(14, (value / max) * 100)}%`,
        transformOrigin: "bottom",
      }}
      className={cn(
        "flex-1 rounded-[2px] border-0 p-0 transition-all",
        dayBarStyleClass(value === null, active, dimmed),
      )}
    />
  );
};

const SparklineCaption = ({
  hoveredDay,
  avg,
  view,
}: {
  hoveredDay: PlanUsageDay | null;
  avg: number;
  view: MeterView;
}) => (
  <div className="flex items-center justify-between gap-2 text-[11px]">
    <span className="font-medium tracking-[0.04em] uppercase text-muted-foreground">
      {view.labels.dailyTrend}
    </span>
    <span className="text-muted-foreground">
      {hoveredDay && hoveredDay.value !== null ? (
        <>
          <strong className="font-medium text-foreground">{hoveredDay.label}</strong> ·{" "}
          {view.format(hoveredDay.value, 0)} {view.unit}
        </>
      ) : (
        view.labels.dailyAverage(view.format(avg, 0))
      )}
    </span>
  </div>
);

const UsageDailySparkline = ({
  daily,
  hoveredDay,
  view,
  onHoverDay,
  onSelectDay,
}: {
  daily?: readonly PlanUsageDay[];
  hoveredDay: PlanUsageDay | null;
  view: MeterView;
  onHoverDay: (day: PlanUsageDay | null) => void;
  onSelectDay?: (day: PlanUsageDay) => void;
}) => {
  if (!daily || daily.length === 0) return null;
  const max = Math.max(1, ...daily.map((d) => d.value ?? 0));
  const hasHover = Boolean(hoveredDay && hoveredDay.value !== null);

  return (
    <div
      data-slot="usage-meter-daily"
      className="grid grid-cols-1 min-w-0 gap-2 border-t border-border/70 pt-3"
      onMouseLeave={() => onHoverDay(null)}
    >
      <SparklineCaption hoveredDay={hoveredDay} avg={computeDailyAverage(daily)} view={view} />
      <div className="flex h-8 items-end gap-[2px]">
        {daily.map((day, idx) => (
          <SparklineDayBar
            key={`${daily.length}-${day.label}-${idx}`}
            day={day}
            idx={idx}
            max={max}
            active={hoveredDay?.label === day.label}
            dimmed={hasHover && hoveredDay?.label !== day.label}
            view={view}
            onHover={onHoverDay}
            onSelect={onSelectDay}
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

const LimitProgressBar = ({ ratio, barColor }: { ratio: number | null; barColor: string }) =>
  ratio === null ? (
    <div
      aria-hidden="true"
      style={{
        backgroundImage:
          "repeating-linear-gradient(-45deg, var(--ui-border) 0 3px, transparent 3px 7px)",
      }}
      className="h-1.5 w-full rounded-full bg-muted/40"
    />
  ) : (
    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <span
        style={{ width: `${Math.min(100, ratio * 100)}%`, backgroundColor: barColor }}
        className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-(--ui-duration-slow)"
      />
    </div>
  );

const LimitCardItem = ({ limit, view }: { limit: PlanUsageLimit; view: MeterView }) => {
  const total = limit.total ?? null;
  const ratio = total === null ? null : total > 0 ? limit.used / total : 0;
  const state = ratio === null ? "ok" : computeUsageState(ratio, view.warnAt);
  const barColor = resolveLimitBarColor(state, view.surface);
  const decimals = limit.decimals ?? 0;
  const totalText =
    total === null
      ? view.labels.unlimited
      : `${view.format(total, decimals)}${limit.unit ? ` ${limit.unit}` : ""}`;

  return (
    <div className="grid min-w-0 gap-1">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className="truncate">{limit.label}</span>
        {state !== "ok" && (
          <span
            title={state === "limit" ? view.labels.limitReached : view.labels.nearLimit}
            style={{ backgroundColor: barColor }}
            className="size-1.5 shrink-0 rounded-full"
          />
        )}
      </div>
      <p className="m-0 text-xs tabular-nums">
        <strong className="font-semibold text-foreground">
          {view.format(limit.used, decimals)}
        </strong>
        <span className="text-muted-foreground"> / {totalText}</span>
      </p>
      <LimitProgressBar ratio={ratio} barColor={barColor} />
    </div>
  );
};

const UsageLimitsGrid = ({
  limits,
  view,
}: {
  limits?: readonly PlanUsageLimit[];
  view: MeterView;
}) => {
  if (!limits || limits.length === 0) return null;
  return (
    <div
      data-slot="usage-meter-limits"
      className="grid grid-cols-1 gap-3 border-t border-border/70 pt-3 @min-[24rem]/pum:grid-cols-3"
    >
      {limits.map((limit) => (
        <LimitCardItem key={limit.id ?? limit.label} limit={limit} view={view} />
      ))}
    </div>
  );
};
const PeriodSwitchGroup = ({
  periods,
  activePeriod,
  layoutId,
  view,
  onSelectPeriod,
}: {
  periods: readonly PlanUsagePeriod[];
  activePeriod: string;
  layoutId: string;
  view: MeterView;
  onSelectPeriod: (id: string) => void;
}) => (
  <fieldset aria-label={view.labels.periodGroup} className={pumSwitchWrap}>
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
              layoutId={view.reducedMotion ? undefined : layoutId}
              transition={
                view.reducedMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 520, damping: 36 }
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

interface MeterHeaderProps {
  titleId: string;
  title: ReactNode;
  plan?: ReactNode;
  resetInfo: { short: string; full: string } | null;
  periods?: readonly PlanUsagePeriod[];
  activePeriod: string;
  layoutId: string;
  refreshing: boolean;
  view: MeterView;
  onSelectPeriod: (id: string) => void;
  onRefresh?: () => void;
}

const HeaderTitle = ({
  titleId,
  title,
  plan,
  resetInfo,
}: Pick<MeterHeaderProps, "titleId" | "title" | "plan" | "resetInfo">) => {
  const meta = [plan, resetInfo?.short].filter(Boolean);
  return (
    <div className="min-w-0">
      <p id={titleId} className="m-0 truncate text-sm font-semibold text-foreground">
        {title}
      </p>
      {meta.length > 0 && (
        <p title={resetInfo?.full} className="m-0 mt-0.5 truncate text-xs text-muted-foreground">
          {meta.map((item, index) => (
            <span key={index}>
              {index > 0 && " · "}
              {item}
            </span>
          ))}
        </p>
      )}
    </div>
  );
};

const RefreshButton = ({
  refreshing,
  label,
  onRefresh,
}: {
  refreshing: boolean;
  label: string;
  onRefresh: () => void;
}) => (
  <button
    type="button"
    aria-label={label}
    disabled={refreshing}
    onClick={onRefresh}
    className={pumIconBtn}
  >
    <RotateCw
      aria-hidden="true"
      className={cn("size-3.5", refreshing && "motion-safe:animate-spin")}
    />
  </button>
);

const UsageMeterHeader = (p: MeterHeaderProps) => (
  <div data-slot="usage-meter-header" className="flex flex-wrap items-start justify-between gap-2">
    <HeaderTitle titleId={p.titleId} title={p.title} plan={p.plan} resetInfo={p.resetInfo} />
    <div className="flex items-center gap-1">
      {p.periods && p.periods.length > 0 && (
        <PeriodSwitchGroup
          periods={p.periods}
          activePeriod={p.activePeriod}
          layoutId={p.layoutId}
          view={p.view}
          onSelectPeriod={p.onSelectPeriod}
        />
      )}
      {p.onRefresh && (
        <RefreshButton
          refreshing={p.refreshing}
          label={p.view.labels.refresh}
          onRefresh={p.onRefresh}
        />
      )}
    </div>
  </div>
);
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

export const DEFAULT_PLAN_USAGE_LABELS: PlanUsageMeterLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无用量数据",
  periodGroup: "统计周期",
  refresh: "刷新用量",
  dailyTrend: "每日趋势",
  dailyAverage: (value) => `日均 ${value} / 天`,
  dayValue: (label, value, unit) => `${label} ${value} ${unit}`,
  dayNoData: (label) => `${label} 尚无数据`,
  remaining: (value, unit) => `剩余 ${value} ${unit}`,
  limitReached: "已达上限",
  nearLimit: "接近上限",
  unlimited: "∞",
  upgrade: "升级套餐",
  topUp: "补充额度",
  resetToday: "今日重置",
  resetIn: (days) => `${days} 天后重置`,
  resetDate: (date) => `重置日期：${date.getMonth() + 1} 月 ${date.getDate()} 日`,
};

/** 各部件共享的展示配置：文案、数值格式、单位与动效偏好 */
interface MeterView {
  labels: PlanUsageMeterLabels;
  format: (value: number, decimals: number) => string;
  unit: string;
  warnAt: number;
  surface: PlanUsageMeterSurface;
  reducedMotion: boolean;
}

interface NormalizedUsageCategory {
  key: string;
  source: PlanUsageCategory;
  label: string;
  value: number;
  shareOfUsed: number;
  shareOfTotal: number;
  color: string;
}

/** 默认数值格式：千分位分组，服务端与客户端输出一致 */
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

function defaultPalette(surface: PlanUsageMeterSurface): readonly string[] {
  return surface === "classic" ? CLASSIC_SHADES : CLEAN_SHADES;
}

export function normalizeUsageCategories(
  categories: readonly PlanUsageCategory[],
  total: number,
  palette: readonly string[],
): { items: NormalizedUsageCategory[]; usedSum: number; pct: number } {
  const positive = categories.filter((category) => category.value > 0);
  const usedSum = positive.reduce((acc, category) => acc + category.value, 0);
  const safeTotal = Math.max(1, total);
  const items = positive.map((category, idx) => ({
    key: category.id ?? category.label,
    source: category,
    label: category.label,
    value: category.value,
    shareOfUsed: usedSum > 0 ? Math.round((category.value / usedSum) * 100) : 0,
    shareOfTotal: Math.min(100, (category.value / safeTotal) * 100),
    color: category.color ?? palette[idx % palette.length] ?? "var(--ui-trail)",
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
  resetAt: Date | string | number | undefined,
  labels: Pick<PlanUsageMeterLabels, "resetToday" | "resetIn" | "resetDate">,
): { short: string; full: string } | null {
  if (resetAt === undefined) return null;
  const date = resetAt instanceof Date ? resetAt : new Date(resetAt);
  if (Number.isNaN(date.getTime())) return null;
  const diffDays = Math.max(0, Math.ceil((date.getTime() - Date.now()) / 86_400_000));
  return {
    short: diffDays === 0 ? labels.resetToday : labels.resetIn(diffDays),
    full: labels.resetDate(date),
  };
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

const CategoryLegendList = ({
  items,
  activeCat,
  view,
  onHoverCat,
  onSelect,
}: {
  items: readonly NormalizedUsageCategory[];
  activeCat: string | null;
  view: MeterView;
  onHoverCat: (key: string | null) => void;
  onSelect?: (category: PlanUsageCategory) => void;
}) => (
  <ul data-slot="usage-meter-legend" className="m-0 grid list-none gap-1 p-0">
    {items.map((item) => (
      <li key={item.key}>
        <button
          type="button"
          onMouseEnter={() => onHoverCat(item.key)}
          onFocus={() => onHoverCat(item.key)}
          onClick={() => onSelect?.(item.source)}
          className={cn(
            "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border-0 bg-transparent px-1 py-0.5 text-xs transition-opacity",
            activeCat && activeCat !== item.key && "opacity-40",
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
            <strong className="font-medium text-foreground">{view.format(item.value, 0)}</strong>{" "}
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
  state: PlanUsageState;
  activeCat: string | null;
  view: MeterView;
  onHoverCat: (key: string | null) => void;
  onSelectCategory?: (category: PlanUsageCategory) => void;
}

const UsageStackedMeter = (p: StackedMeterProps) => {
  const shownUsed = useTweenMeterNumber(p.usedSum, p.view.reducedMotion);
  const shownPct = useTweenMeterNumber(p.pct, p.view.reducedMotion);
  return (
    <div className="grid grid-cols-1 min-w-0 gap-2.5" onMouseLeave={() => p.onHoverCat(null)}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="m-0 flex flex-wrap items-baseline gap-1.5">
          <strong className={pumUsedValue}>{p.view.format(Math.round(shownUsed), 0)}</strong>
          <span className="text-xs text-muted-foreground">
            / {p.view.format(p.total, 0)} {p.view.unit}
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
        activeCat={p.activeCat}
        view={p.view}
        onHoverCat={p.onHoverCat}
        onSelect={p.onSelectCategory}
      />
      <CategoryLegendList
        items={p.items}
        activeCat={p.activeCat}
        view={p.view}
        onHoverCat={p.onHoverCat}
        onSelect={p.onSelectCategory}
      />
    </div>
  );
};

const UsageMeterFooter = ({
  remaining,
  state,
  view,
  onUpgrade,
}: {
  remaining: number;
  state: PlanUsageState;
  view: MeterView;
  onUpgrade?: (state: PlanUsageState) => void;
}) => {
  const shownRemaining = useTweenMeterNumber(remaining, view.reducedMotion);
  return (
    <div data-slot="usage-meter-footer" className={pumFooter}>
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
            ? view.labels.limitReached
            : view.labels.remaining(view.format(Math.round(shownRemaining), 0), view.unit)}
        </span>
      </span>
      {onUpgrade && (
        <button
          type="button"
          onClick={() => onUpgrade(state)}
          className={state === "ok" ? pumCtaOk : pumCtaUrgent}
        >
          {state === "ok" ? view.labels.upgrade : view.labels.topUp}
        </button>
      )}
    </div>
  );
};
function findSegmentCenterPct(items: readonly NormalizedUsageCategory[], key: string): number {
  let offset = 0;
  for (const item of items) {
    if (item.key === key) return Math.max(18, Math.min(82, offset + item.shareOfTotal / 2));
    offset += item.shareOfTotal;
  }
  return 50;
}

const StackedBarTooltip = ({
  hovered,
  centerPct,
  view,
}: {
  hovered: NormalizedUsageCategory;
  centerPct: number;
  view: MeterView;
}) => (
  <motion.div
    data-slot="usage-meter-tooltip"
    initial={view.reducedMotion ? false : { opacity: 0, y: 4 }}
    animate={{ opacity: 1, y: 0, left: `${centerPct}%` }}
    exit={view.reducedMotion ? undefined : { opacity: 0, y: 4 }}
    transition={view.reducedMotion ? { duration: 0 } : { duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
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
      {view.format(hovered.value, 0)} {view.unit} · {hovered.shareOfUsed}%
    </div>
  </motion.div>
);

interface StackedBarTrackProps {
  items: readonly NormalizedUsageCategory[];
  activeCat: string | null;
  view: MeterView;
  onHoverCat: (key: string | null) => void;
  onSelect?: (category: PlanUsageCategory) => void;
}

const StackedBarTrack = ({
  items,
  activeCat,
  view,
  onHoverCat,
  onSelect,
}: StackedBarTrackProps) => {
  const hovered = items.find((item) => item.key === activeCat);
  const centerPct = hovered ? findSegmentCenterPct(items, hovered.key) : 50;
  return (
    <div data-slot="usage-meter-track" className="relative">
      <div className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-muted group-data-[surface=classic]/pum:h-2.5">
        {items.map((item) => (
          <motion.button
            key={item.key}
            type="button"
            aria-label={`${item.label} ${view.format(item.value, 0)} ${view.unit} (${item.shareOfUsed}%)`}
            initial={false}
            animate={{ width: `${item.shareOfTotal}%` }}
            transition={
              view.reducedMotion ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
            }
            onMouseEnter={() => onHoverCat(item.key)}
            onFocus={() => onHoverCat(item.key)}
            onClick={() => onSelect?.(item.source)}
            style={{
              backgroundColor: item.color,
              opacity: activeCat && activeCat !== item.key ? 0.35 : 1,
            }}
            className="h-full cursor-pointer border-0 p-0 transition-opacity first:rounded-l-full last:rounded-r-full"
          />
        ))}
      </div>
      <AnimatePresence>
        {hovered && <StackedBarTooltip hovered={hovered} centerPct={centerPct} view={view} />}
      </AnimatePresence>
    </div>
  );
};
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeArticleProps<TSource>(props: PlanUsageMeterProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    plan: _plan,
    unit: _unit,
    periods: _periods,
    period: _period,
    defaultPeriod: _defaultPeriod,
    onPeriodChange: _onPeriodChange,
    warnAt: _warnAt,
    surface: _surface,
    size: _size,
    palette: _palette,
    formatValue: _formatValue,
    labels: _labels,
    onUpgrade: _onUpgrade,
    onRefresh: _onRefresh,
    onCategorySelect: _onCategorySelect,
    onDaySelect: _onDaySelect,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function usePeriod({
  periods,
  period,
  defaultPeriod,
  onPeriodChange,
}: Pick<PlanUsageMeterBaseProps, "periods" | "period" | "defaultPeriod" | "onPeriodChange">) {
  const [innerPeriod, setInnerPeriod] = useState(defaultPeriod ?? periods?.[0]?.id ?? "");
  const select = (id: string) => {
    if (period === undefined) setInnerPeriod(id);
    onPeriodChange?.(id);
  };
  return { activePeriod: period ?? innerPeriod, select };
}

function useMeterView({
  labels,
  formatValue,
  unit,
  warnAt,
  surface,
}: PlanUsageMeterBaseProps): MeterView {
  const reducedMotion = Boolean(useReducedMotion());
  const merged = useMemo(() => ({ ...DEFAULT_PLAN_USAGE_LABELS, ...labels }), [labels]);
  return {
    labels: merged,
    format: formatValue ?? formatMeterInt,
    unit: unit ?? "积分",
    warnAt: warnAt ?? 0.8,
    surface: surface ?? "clean",
    reducedMotion,
  };
}

interface MeterContentProps extends Pick<
  PlanUsageMeterBaseProps,
  "onCategorySelect" | "onDaySelect"
> {
  data: PlanUsageData;
  view: MeterView;
  palette: readonly string[];
}

function UsageMeterContent({
  data,
  view,
  palette,
  onCategorySelect,
  onDaySelect,
}: MeterContentProps) {
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<PlanUsageDay | null>(null);
  const { items, usedSum, pct } = useMemo(
    () => normalizeUsageCategories(data.categories, data.total, palette),
    [data.categories, data.total, palette],
  );
  const state = computeUsageState(data.total > 0 ? usedSum / data.total : 0, view.warnAt);
  return (
    <>
      <UsageStackedMeter
        items={items}
        usedSum={usedSum}
        total={data.total}
        pct={pct}
        state={state}
        activeCat={activeCat}
        view={view}
        onHoverCat={setActiveCat}
        onSelectCategory={onCategorySelect}
      />
      <UsageDailySparkline
        daily={data.daily}
        hoveredDay={hoveredDay}
        view={view}
        onHoverDay={setHoveredDay}
        onSelectDay={onDaySelect}
      />
      <UsageLimitsGrid limits={data.limits} view={view} />
    </>
  );
}

interface MeterHeaderSectionProps {
  props: PlanUsageMeterBaseProps;
  data: PlanUsageData | undefined;
  status: DataStatus;
  titleId: string;
  view: MeterView;
}

const MeterHeaderSection = ({ props, data, status, titleId, view }: MeterHeaderSectionProps) => {
  const { activePeriod, select } = usePeriod(props);
  const resetInfo = useMemo(
    () => formatResetLabel(data?.resetAt, view.labels),
    [data?.resetAt, view.labels],
  );
  return (
    <UsageMeterHeader
      titleId={titleId}
      title={props.title ?? "套餐用量"}
      plan={props.plan}
      resetInfo={status === "success" ? resetInfo : null}
      periods={props.periods}
      activePeriod={activePeriod}
      layoutId={`pum-pill-${titleId}`}
      refreshing={status === "loading"}
      view={view}
      onSelectPeriod={select}
      onRefresh={props.onRefresh}
    />
  );
};

const MeterDataRegion = ({
  props,
  data,
  status,
  view,
}: Omit<MeterHeaderSectionProps, "titleId">) => (
  <DataState
    status={status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={view.labels}
    skeletonRows={4}
  >
    {data && (
      <UsageMeterContent
        data={data}
        view={view}
        palette={props.palette ?? defaultPalette(view.surface)}
        onCategorySelect={props.onCategorySelect}
        onDaySelect={props.onDaySelect}
      />
    )}
  </DataState>
);

/** 已用合计与用量状态：负值分类不计入 */
function usageSummary(data: PlanUsageData | undefined, warnAt: number) {
  const usedSum = data?.categories.reduce((acc, item) => acc + Math.max(0, item.value), 0) ?? 0;
  const total = data?.total ?? 0;
  return { usedSum, state: computeUsageState(total > 0 ? usedSum / total : 0, warnAt) };
}

export function PlanUsageMeter<TSource = PlanUsageData>(props: PlanUsageMeterProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, data === undefined);
  const view = useMeterView(props);
  const titleId = useId();
  const { usedSum, state } = usageSummary(data, view.warnAt);
  const settled = status === "success" ? data : undefined;

  return (
    <article
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="plan-usage-meter"
      data-surface={view.surface}
      data-size={props.size ?? "md"}
      data-status={status}
      data-state={settled && state}
      className={cn(pumRoot, props.className)}
      {...nativeArticleProps(props)}
    >
      <div className={pumBody}>
        <MeterHeaderSection
          props={props}
          data={data}
          status={status}
          titleId={titleId}
          view={view}
        />
        <MeterDataRegion props={props} data={data} status={status} view={view} />
      </div>
      {settled && (
        <UsageMeterFooter
          remaining={Math.max(0, settled.total - usedSum)}
          state={state}
          view={view}
          onUpgrade={props.onUpgrade}
        />
      )}
    </article>
  );
}
