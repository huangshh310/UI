// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** ModelUsage：按模型厂商堆叠展示 Token、费用与请求数占比，悬停联动查看模型明细与任务分布。 */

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
  "hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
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
  /** 厂商主题色（推荐使用 --ui-* CSS 变量） */
  color: string;
  logo?: ReactNode;
  models: UsageModel[];
}

export interface UsageTaskKindConfig {
  label: string;
  color: string;
  icon?: ReactNode;
}

export interface ModelUsageProps extends Omit<ComponentProps<"article">, "title"> {
  companies: UsageCompany[];
  metrics?: UsageMetric[];
  defaultMetric?: UsageMetric;
  metric?: UsageMetric;
  onMetricChange?: (metric: UsageMetric) => void;
  title?: string;
  previous?: UsageValues;
  since?: string;
  kinds?: Record<string, UsageTaskKindConfig>;
  surface?: ModelUsageSurface;
  ariaLabel?: string;
}
interface EvaluatedModelSegment {
  model: UsageModel;
  value: number;
  sharePct: number;
  shadeColor: string;
}

interface EvaluatedCompanyBar {
  company: UsageCompany;
  total: number;
  segments: EvaluatedModelSegment[];
}

interface EvaluatedTaskShare {
  kind: string;
  value: number;
  pct: number;
}

export const METRIC_LABELS: Record<UsageMetric, string> = {
  tokens: "Token",
  cost: "费用",
  requests: "请求",
};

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
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(safe));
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
): { bars: EvaluatedCompanyBar[]; grandTotal: number; ceiling: number } {
  const bars: EvaluatedCompanyBar[] = companies.map((company) => {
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
        mixPct >= 100
          ? company.color
          : `color-mix(in srgb, ${company.color} ${mixPct}%, var(--ui-card))`;
      return {
        model: item.model,
        value: item.value,
        sharePct: total > 0 ? Math.round((item.value / total) * 100) : 0,
        shadeColor,
      };
    });
    return { company, total, segments };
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

const UsageHeader = (props: {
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
interface PopoverProps {
  bar: EvaluatedCompanyBar;
  metric: UsageMetric;
  alignRight: boolean;
  reducedMotion: boolean;
}

const UsagePopoverCard = ({ bar, metric, alignRight, reducedMotion }: PopoverProps) => (
  <motion.div
    data-slot="model-usage-popover"
    initial={reducedMotion ? false : { opacity: 0, y: 4, scale: 0.97 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={reducedMotion ? undefined : { opacity: 0, y: 4, scale: 0.97 }}
    transition={reducedMotion ? { duration: 0 } : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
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
              {formatUsageMetric(seg.value, metric)}
            </strong>
          </span>
        </li>
      ))}
    </ul>
    <div className="mt-1.5 flex items-center justify-between border-t border-border/70 pt-1.5 font-semibold">
      <span className="text-muted-foreground">合计</span>
      <span>{formatUsageMetric(bar.total, metric)}</span>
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
  <div className="flex items-center justify-between gap-2 text-xs">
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
  reducedMotion = false,
}: {
  tasks: readonly EvaluatedTaskShare[];
  kinds: Record<string, UsageTaskKindConfig>;
  activeCompanyName: string | null;
  activeCompanyLogo?: ReactNode;
  reducedMotion?: boolean;
}) => {
  const visible = tasks.filter((t) => t.pct > 0);
  if (visible.length === 0) return null;
  return (
    <div className="border-t border-border/70 pt-3">
      <p className="mb-2.5 flex items-center gap-1.5 text-xs text-muted-foreground">
        <span>任务分布</span>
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
            reducedMotion={reducedMotion}
          />
        ))}
      </div>
    </div>
  );
};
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
