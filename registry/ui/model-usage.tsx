// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ModelUsage：按模型厂商堆叠展示 Token、费用与请求数占比，悬停联动查看模型明细与任务分布。
 * 数据由使用者通过 data / adapter 提供，支持加载 / 空 / 错误状态与维度切换。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { BarChart3, Code2, FlaskConical, Search } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";

export const muRoot = [
  "group/mu @container/mu box-border grid grid-cols-1 min-w-0 w-full max-w-[35rem] gap-4 overflow-hidden rounded-xl bg-card px-5 py-4 font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-2xl data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_3px_10px_rgba(0,0,0,0.07)]",
].join(" ");

export const muDeltaBadge = [
  "inline-flex h-5 items-center rounded-md px-1.5 text-[11.5px] font-medium tabular-nums",
  "group-data-[surface=classic]/mu:rounded-full group-data-[surface=classic]/mu:px-2",
].join(" ");

export const muSwitchWrap = [
  "inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-muted/75 p-0.5",
  "group-data-[surface=classic]/mu:rounded-full group-data-[surface=classic]/mu:p-1",
].join(" ");

export const muSwitchBtn = [
  "relative inline-flex h-6 cursor-pointer items-center justify-center rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors",
  "hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "data-[active=true]:text-foreground",
  "group-data-[surface=classic]/mu:rounded-full",
].join(" ");
export type ModelUsageSurface = "clean" | "classic";

export type UsageMetric = "tokens" | "cost" | "requests";

export type UsageValues = Partial<Record<UsageMetric, number>>;

export interface UsageModel {
  id: string;
  name: string;
  usage: UsageValues;
  tasks?: Record<string, UsageValues>;
}

export interface UsageCompany {
  id: string;
  name: string;
  /** 厂商主题色（推荐使用 --ui-* CSS 变量）；省略时依次取 palette */
  color?: string;
  logo?: ReactNode;
  models: UsageModel[];
}

export interface UsageTaskKindConfig {
  label: string;
  color: string;
  icon?: ReactNode;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface ModelUsageData {
  companies: UsageCompany[];
  /** 上一周期对比基准值 */
  previous?: UsageValues;
  /** 周期对比说明，例如「较上周」 */
  since?: string;
}

/** 组件内部生成的全部文案 */
export interface ModelUsageLabels extends DataStateLabels {
  defaultTitle: string;
  metricGroup: string;
  metricTokens: string;
  metricCost: string;
  metricRequests: string;
  total: string;
  taskDistribution: string;
}

export interface ModelUsageBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  metrics?: UsageMetric[];
  defaultMetric?: UsageMetric;
  metric?: UsageMetric;
  onMetricChange?: (metric: UsageMetric) => void;
  title?: ReactNode;
  kinds?: Record<string, UsageTaskKindConfig>;
  palette?: readonly string[];
  formatValue?: (value: number, metric: UsageMetric) => string;
  labels?: Partial<ModelUsageLabels>;
  surface?: ModelUsageSurface;
  /** 点击厂商柱时触发；未提供时仅悬停/聚焦展示明细 */
  onCompanySelect?: (company: UsageCompany) => void;
}

export type ModelUsageProps<TSource = ModelUsageData> = ModelUsageBaseProps &
  DataSourceProps<ModelUsageData, TSource>;
interface EvaluatedModelSegment {
  model: UsageModel;
  value: number;
  sharePct: number;
  shadeColor: string;
}

interface EvaluatedCompanyBar {
  company: UsageCompany;
  color: string;
  total: number;
  segments: EvaluatedModelSegment[];
}

interface EvaluatedTaskShare {
  kind: string;
  value: number;
  pct: number;
}

export const DEFAULT_USAGE_PALETTE = [
  "var(--ui-destructive)",
  "var(--ui-context-tools)",
  "var(--ui-context-summary)",
  "var(--ui-trail)",
] as const;

export const DEFAULT_MODEL_USAGE_LABELS: ModelUsageLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无模型用量记录",
  defaultTitle: "本周",
  metricGroup: "统计维度",
  metricTokens: "Token",
  metricCost: "费用",
  metricRequests: "请求",
  total: "合计",
  taskDistribution: "任务分布",
};

interface ModelUsageView {
  labels: ModelUsageLabels;
  format: (value: number, metric: UsageMetric) => string;
  reducedMotion: boolean;
}

export const METRIC_LABELS: Record<UsageMetric, string> = {
  tokens: DEFAULT_MODEL_USAGE_LABELS.metricTokens,
  cost: DEFAULT_MODEL_USAGE_LABELS.metricCost,
  requests: DEFAULT_MODEL_USAGE_LABELS.metricRequests,
};

function metricLabel(metric: UsageMetric, labels: ModelUsageLabels): string {
  if (metric === "cost") return labels.metricCost;
  if (metric === "requests") return labels.metricRequests;
  return labels.metricTokens;
}

const SHADE_STEPS = [100, 62, 34, 20];

export function formatUsageMetric(value: number, metric: UsageMetric): string {
  const safe = Math.max(0, value);
  if (metric === "cost") {
    if (safe >= 100) return `$${Math.round(safe)}`;
    if (safe >= 10) return `$${safe.toFixed(safe % 1 === 0 ? 0 : 2)}`;
    return `$${safe.toFixed(safe === 0 ? 0 : 1)}`;
  }
  if (safe >= 1_000_000) return `${(safe / 1_000_000).toFixed(safe >= 10_000_000 ? 1 : 2)}M`;
  if (safe >= 10_000) return `${Math.round(safe / 1000)}k`;
  if (safe >= 1000) return `${(safe / 1000).toFixed(1)}k`;
  return String(Math.round(safe));
}

export function computeNiceCeiling(maxVal: number): number {
  const safe = Math.max(1, maxVal);
  const exp = Math.floor(Math.log10(safe));
  const base = 10 ** exp;
  const norm = safe / base;
  const steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  const picked = steps.find((s) => s >= norm) ?? 10;
  return picked * base;
}

export function buildCompanyBars(
  companies: readonly UsageCompany[],
  metric: UsageMetric,
  palette: readonly string[] = DEFAULT_USAGE_PALETTE,
): { bars: EvaluatedCompanyBar[]; grandTotal: number; ceiling: number } {
  const bars: EvaluatedCompanyBar[] = companies.map((company, companyIdx) => {
    const color = company.color ?? palette[companyIdx % palette.length] ?? "var(--ui-trail)";
    const raw = company.models.map((model) => ({
      model,
      value: Math.max(0, model.usage[metric] ?? 0),
    }));
    const sorted = Array.prototype.sort.call(
      [...raw],
      (a: { value: number }, b: { value: number }) => b.value - a.value,
    ) as typeof raw;
    const total = sorted.reduce((acc, item) => acc + item.value, 0);
    const segments: EvaluatedModelSegment[] = sorted.map((item, idx) => {
      const mixPct = SHADE_STEPS[idx] ?? 18;
      const shadeColor =
        mixPct >= 100 ? color : `color-mix(in srgb, ${color} ${mixPct}%, var(--ui-card))`;
      return {
        model: item.model,
        value: item.value,
        sharePct: total > 0 ? Math.round((item.value / total) * 100) : 0,
        shadeColor,
      };
    });
    return { company, color, total, segments };
  });

  const grandTotal = bars.reduce((acc, b) => acc + b.total, 0);
  const maxCompany = bars.reduce((acc, b) => Math.max(acc, b.total), 0);
  return { bars, grandTotal, ceiling: computeNiceCeiling(maxCompany) };
}

export function computeDeltaPercent(
  total: number,
  previous: UsageValues | undefined,
  metric: UsageMetric,
): number | null {
  const prev = previous?.[metric];
  if (prev === undefined || prev <= 0) return null;
  return Math.round(((total - prev) / prev) * 100);
}

function accumulateCompanyTasks(
  totals: Map<string, number>,
  company: UsageCompany,
  metric: UsageMetric,
) {
  for (const model of company.models) {
    if (!model.tasks) continue;
    for (const [kind, vals] of Object.entries(model.tasks)) {
      totals.set(kind, (totals.get(kind) ?? 0) + Math.max(0, vals[metric] ?? 0));
    }
  }
}

export function aggregateTaskShares(
  companies: readonly UsageCompany[],
  metric: UsageMetric,
  activeCompanyId: string | null,
  knownKinds: readonly string[],
): EvaluatedTaskShare[] {
  const scope = activeCompanyId ? companies.filter((c) => c.id === activeCompanyId) : companies;
  const totals = new Map<string, number>();
  for (const kind of knownKinds) totals.set(kind, 0);
  for (const company of scope) accumulateCompanyTasks(totals, company, metric);

  const sum = Array.from(totals.values()).reduce((a, b) => a + b, 0);
  if (sum <= 0 && knownKinds.length === 0) return [];
  return Array.from(totals.entries()).map(([kind, value]) => ({
    kind,
    value,
    pct: sum > 0 ? Math.round((value / sum) * 100) : 0,
  }));
}
const UsageMetricSwitch = ({
  metrics,
  metric,
  onMetricChange,
  layoutId,
  view,
}: {
  metrics: readonly UsageMetric[];
  metric: UsageMetric;
  onMetricChange: (m: UsageMetric) => void;
  layoutId: string;
  view: ModelUsageView;
}) => {
  if (metrics.length <= 1) return null;
  return (
    <fieldset
      data-slot="model-usage-metrics"
      aria-label={view.labels.metricGroup}
      className={`m-0 border-0 ${muSwitchWrap}`}
    >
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
                layoutId={view.reducedMotion ? undefined : layoutId}
                transition={
                  view.reducedMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 520, damping: 36 }
                }
                className="absolute inset-0 rounded-md bg-card shadow-2xs group-data-[surface=classic]/mu:rounded-full"
              />
            )}
            <span className="relative z-10">{metricLabel(m, view.labels)}</span>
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

const UsageDeltaBadge = ({
  deltaPct,
  since,
  reducedMotion,
}: {
  deltaPct: number;
  since?: string;
  reducedMotion: boolean;
}) => (
  <span
    className={cn(
      muDeltaBadge,
      "gap-1",
      deltaPct >= 0
        ? "bg-success/14 text-success dark:bg-success/18"
        : "bg-destructive/12 text-destructive",
    )}
  >
    <RollingValue
      text={deltaPct >= 0 ? `+${deltaPct}%` : `${deltaPct}%`}
      reducedMotion={reducedMotion}
    />
    {since && <span>{since}</span>}
  </span>
);

const UsageHeader = (props: {
  titleId: string;
  title: ReactNode;
  grandTotal: number | null;
  metric: UsageMetric;
  deltaPct: number | null;
  since?: string;
  metrics: readonly UsageMetric[];
  onMetricChange: (m: UsageMetric) => void;
  layoutId: string;
  view: ModelUsageView;
}) => (
  <div
    data-slot="model-usage-header"
    className="flex flex-wrap items-center justify-between gap-2.5"
  >
    <div className="flex flex-wrap items-center gap-2">
      <span id={props.titleId} className="text-muted-foreground">
        {props.title}
      </span>
      {props.grandTotal !== null && (
        <RollingValue
          text={props.view.format(props.grandTotal, props.metric)}
          reducedMotion={props.view.reducedMotion}
          className="text-base font-semibold text-foreground"
        />
      )}
      {props.deltaPct !== null && (
        <UsageDeltaBadge
          deltaPct={props.deltaPct}
          since={props.since}
          reducedMotion={props.view.reducedMotion}
        />
      )}
    </div>
    <UsageMetricSwitch
      metrics={props.metrics}
      metric={props.metric}
      onMetricChange={props.onMetricChange}
      layoutId={props.layoutId}
      view={props.view}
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
  onSelect?: (company: UsageCompany) => void;
  onKeyDown: (e: KeyboardEvent) => void;
  view: ModelUsageView;
}

const UsageCompanyColumn = (p: UsageColumnProps) => {
  const totalPct = Math.min(100, (p.bar.total / p.ceiling) * 100);
  return (
    <button
      type="button"
      data-slot="model-usage-column"
      onMouseEnter={p.onActivate}
      onFocus={p.onActivate}
      onClick={p.onSelect ? () => p.onSelect?.(p.bar.company) : undefined}
      onKeyDown={p.onKeyDown}
      className={cn(
        "group relative flex h-full cursor-pointer flex-col items-center justify-end gap-1 border-0 bg-transparent p-0 transition-opacity focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        p.isDimmed && "opacity-35",
      )}
    >
      <RollingValue
        text={p.view.format(p.bar.total, p.metric)}
        reducedMotion={p.view.reducedMotion}
        className="text-[11px] font-medium text-foreground"
      />{" "}
      <motion.span
        initial={p.view.reducedMotion ? false : { height: 0 }}
        animate={{ height: `${Math.max(4, totalPct)}%` }}
        transition={
          p.view.reducedMotion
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
  onCompanySelect?: (company: UsageCompany) => void;
  view: ModelUsageView;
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
    <div
      style={{ gridTemplateColumns: `repeat(${Math.max(1, p.bars.length)}, minmax(0, 1fr))` }}
      className="relative z-10 grid flex-1 items-end gap-3 px-2 pt-4 pb-6"
    >
      {p.bars.map((bar, idx) => (
        <UsageCompanyColumn
          key={bar.company.id}
          bar={bar}
          ceiling={p.ceiling}
          metric={p.metric}
          colIndex={idx}
          isDimmed={p.activeId !== null && p.activeId !== bar.company.id}
          onActivate={() => p.onActiveChange(bar.company.id)}
          onSelect={p.onCompanySelect}
          onKeyDown={(e) => onKey(e, idx)}
          view={p.view}
        />
      ))}
    </div>
  </div>
);

const UsageStackedChart = (p: UsageChartProps) => {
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
      data-slot="model-usage-chart"
      className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-2 pt-2"
      onMouseLeave={() => p.onActiveChange(null)}
    >
      <div className="flex h-44 flex-col justify-between pb-6 text-right text-[11px] text-muted-foreground">
        {ticks.map((val) => (
          <span key={val}>{p.view.format(val, p.metric)}</span>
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
            view={p.view}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
const DEFAULT_TASK_KINDS: Record<string, UsageTaskKindConfig> = {
  search: { label: "检索", color: "var(--ui-destructive)", icon: <Search className="size-3" /> },
  analyze: {
    label: "分析",
    color: "var(--ui-context-tools)",
    icon: <BarChart3 className="size-3" />,
  },
  code: { label: "编码", color: "var(--ui-context-summary)", icon: <Code2 className="size-3" /> },
  test: { label: "测试", color: "var(--ui-trail)", icon: <FlaskConical className="size-3" /> },
};

interface PopoverProps {
  bar: EvaluatedCompanyBar;
  metric: UsageMetric;
  alignRight: boolean;
  view: ModelUsageView;
}

const UsagePopoverCard = ({ bar, metric, alignRight, view }: PopoverProps) => (
  <motion.div
    data-slot="model-usage-popover"
    initial={view.reducedMotion ? false : { opacity: 0, y: 4, scale: 0.97 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={view.reducedMotion ? undefined : { opacity: 0, y: 4, scale: 0.97 }}
    transition={view.reducedMotion ? { duration: 0 } : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
    className={cn(
      "pointer-events-none absolute top-2 z-20 w-52 rounded-xl border border-border/80 bg-popover p-2.5 text-xs text-popover-foreground shadow-lg",
      alignRight ? "left-12" : "right-2",
    )}
  >
    <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-foreground">
      {bar.company.logo}
      <span>{bar.company.name}</span>
    </div>
    <ul className="m-0 grid list-none gap-1 p-0">
      {bar.segments.map((seg) => (
        <li key={seg.model.id} className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-1.5">
            <span
              aria-hidden="true"
              style={{ backgroundColor: seg.shadeColor }}
              className="size-2 shrink-0 rounded-full"
            />
            <span className="truncate text-foreground">{seg.model.name}</span>
          </span>
          <span className="shrink-0 tabular-nums">
            <span className="me-1 text-muted-foreground">{seg.sharePct}%</span>
            <strong className="font-semibold text-foreground">
              {view.format(seg.value, metric)}
            </strong>
          </span>
        </li>
      ))}
    </ul>
    <div className="mt-1.5 flex items-center justify-between border-t border-border/70 pt-1.5 font-semibold">
      <span className="text-muted-foreground">{view.labels.total}</span>
      <span>{view.format(bar.total, metric)}</span>
    </div>
  </motion.div>
);

const UsageTaskRow = ({
  task,
  cfg,
  reducedMotion,
}: {
  task: EvaluatedTaskShare;
  cfg: UsageTaskKindConfig;
  reducedMotion: boolean;
}) => (
  <div data-slot="model-usage-task" className="flex items-center justify-between gap-2 text-xs">
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden="true"
        style={{
          color: cfg.color,
          backgroundColor: `color-mix(in srgb, ${cfg.color} 14%, transparent)`,
        }}
        className="inline-flex size-5 shrink-0 items-center justify-center rounded-md"
      >
        {cfg.icon}
      </span>
      <span className="truncate text-foreground">{cfg.label}</span>
    </span>
    <span className="flex shrink-0 items-center gap-2">
      <span className="relative h-1.5 w-12 overflow-hidden rounded-full bg-muted">
        <motion.span
          initial={false}
          animate={{ width: `${task.pct}%` }}
          transition={
            reducedMotion ? { duration: 0 } : { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
          }
          style={{ backgroundColor: cfg.color }}
          className="absolute inset-y-0 left-0 rounded-full"
        />
      </span>
      <span className="w-8 text-right font-medium text-foreground tabular-nums">{task.pct}%</span>
    </span>
  </div>
);

const UsageTasksGrid = ({
  tasks,
  kinds,
  activeCompanyName,
  activeCompanyLogo,
  view,
}: {
  tasks: readonly EvaluatedTaskShare[];
  kinds: Record<string, UsageTaskKindConfig>;
  activeCompanyName: string | null;
  activeCompanyLogo?: ReactNode;
  view: ModelUsageView;
}) => {
  const visible = tasks.filter((t) => t.pct > 0);
  if (visible.length === 0) return null;
  return (
    <div data-slot="model-usage-tasks" className="border-t border-border/70 pt-3">
      <p className="mb-2.5 flex items-center gap-1.5 text-xs text-muted-foreground">
        <span>{view.labels.taskDistribution}</span>
        {activeCompanyName && (
          <span className="inline-flex items-center gap-1 font-medium text-foreground">
            {activeCompanyLogo}
            <span>{activeCompanyName}</span>
          </span>
        )}
      </p>
      <div className="grid grid-cols-1 gap-x-6 gap-y-2 @min-[22rem]/mu:grid-cols-2">
        {visible.map((task) => (
          <UsageTaskRow
            key={task.kind}
            task={task}
            cfg={kinds[task.kind] ?? { label: task.kind, color: "var(--ui-trail)" }}
            reducedMotion={view.reducedMotion}
          />
        ))}
      </div>
    </div>
  );
};
const DEFAULT_METRICS: UsageMetric[] = ["tokens", "cost", "requests"];

function stripModelUsageProps<TSource>(props: ModelUsageProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    metrics: _m,
    defaultMetric: _dm,
    metric: _mt,
    onMetricChange: _om,
    title: _t,
    kinds: _k,
    palette: _pa,
    formatValue: _fv,
    labels: _l,
    surface: _sf,
    onCompanySelect: _cs,
    className: _c,
    ...rest
  } = props;
  return rest;
}

function useUsageView(props: ModelUsageBaseProps): ModelUsageView {
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo(
    () => ({ ...DEFAULT_MODEL_USAGE_LABELS, ...props.labels }),
    [props.labels],
  );
  return {
    labels,
    format: props.formatValue ?? formatUsageMetric,
    reducedMotion,
  };
}

function useUsageMetric(props: ModelUsageBaseProps, metrics: readonly UsageMetric[]) {
  const [innerMetric, setInnerMetric] = useState<UsageMetric>(
    props.defaultMetric ?? metrics[0] ?? "tokens",
  );
  const currentMetric = props.metric ?? innerMetric;
  const handleMetricChange = (next: UsageMetric) => {
    if (props.metric === undefined) setInnerMetric(next);
    props.onMetricChange?.(next);
  };
  return { currentMetric, handleMetricChange };
}

function ModelUsageContent({
  data,
  metric,
  kinds,
  palette,
  view,
  onCompanySelect,
}: {
  data: ModelUsageData;
  metric: UsageMetric;
  kinds: ModelUsageBaseProps["kinds"];
  palette: readonly string[];
  view: ModelUsageView;
  onCompanySelect?: ModelUsageBaseProps["onCompanySelect"];
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const mergedKinds = useMemo(() => ({ ...DEFAULT_TASK_KINDS, ...kinds }), [kinds]);
  const { bars, ceiling } = useMemo(
    () => buildCompanyBars(data.companies, metric, palette),
    [data.companies, metric, palette],
  );
  const tasks = useMemo(
    () => aggregateTaskShares(data.companies, metric, activeId, Object.keys(mergedKinds)),
    [data.companies, metric, activeId, mergedKinds],
  );
  const activeCompany = data.companies.find((c) => c.id === activeId) ?? null;

  return (
    <>
      <UsageStackedChart
        bars={bars}
        ceiling={ceiling}
        metric={metric}
        activeId={activeId}
        onActiveChange={setActiveId}
        onCompanySelect={onCompanySelect}
        view={view}
      />
      <UsageTasksGrid
        tasks={tasks}
        kinds={mergedKinds}
        activeCompanyName={activeCompany?.name ?? null}
        activeCompanyLogo={activeCompany?.logo}
        view={view}
      />
    </>
  );
}

function useUsageSummary(
  settled: ModelUsageData | undefined,
  metric: UsageMetric,
  palette: readonly string[],
) {
  return useMemo(() => {
    if (!settled) return { grandTotal: null, deltaPct: null };
    const summary = buildCompanyBars(settled.companies, metric, palette);
    return {
      grandTotal: summary.grandTotal,
      deltaPct: computeDeltaPercent(summary.grandTotal, settled.previous, metric),
    };
  }, [settled, metric, palette]);
}

function ModelUsageDataRegion({
  props,
  status,
  settled,
  metric,
  palette,
  view,
}: {
  props: ModelUsageBaseProps;
  status: ReturnType<typeof resolveDataStatus>;
  settled: ModelUsageData | undefined;
  metric: UsageMetric;
  palette: readonly string[];
  view: ModelUsageView;
}) {
  return (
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
      {settled && (
        <ModelUsageContent
          data={settled}
          metric={metric}
          kinds={props.kinds}
          palette={palette}
          view={view}
          onCompanySelect={props.onCompanySelect}
        />
      )}
    </DataState>
  );
}

export function ModelUsage<TSource = ModelUsageData>(props: ModelUsageProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.companies.length === 0);
  const metrics = props.metrics ?? DEFAULT_METRICS;
  const palette = props.palette ?? DEFAULT_USAGE_PALETTE;
  const view = useUsageView(props);
  const { currentMetric, handleMetricChange } = useUsageMetric(props, metrics);
  const titleId = useId();
  const settled = status === "success" ? data : undefined;
  const { grandTotal, deltaPct } = useUsageSummary(settled, currentMetric, palette);

  return (
    <article
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="model-usage"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      className={cn(muRoot, props.className)}
      {...stripModelUsageProps(props)}
    >
      <UsageHeader
        titleId={titleId}
        title={props.title ?? view.labels.defaultTitle}
        grandTotal={grandTotal}
        metric={currentMetric}
        deltaPct={deltaPct}
        since={settled?.since}
        metrics={metrics}
        onMetricChange={handleMetricChange}
        layoutId={`mu-pill-${titleId}`}
        view={view}
      />
      <ModelUsageDataRegion
        props={props}
        status={status}
        settled={settled}
        metric={currentMetric}
        palette={palette}
        view={view}
      />
    </article>
  );
}
