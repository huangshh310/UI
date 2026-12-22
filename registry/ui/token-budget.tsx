// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
import { ArrowRight, Coins } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";

export const tbRoot =
  "group/tb @container/tb mx-auto w-full max-w-[31.25rem] font-sans text-card-foreground";

export const tbFrame = [
  "overflow-hidden rounded-[20px] bg-muted/55 p-1.5 pt-0 ring-1 ring-border/75 shadow-[var(--ui-shadow-sm)]",
  "group-data-[surface=classic]/tb:bg-muted group-data-[surface=classic]/tb:shadow-[var(--ui-shadow-md)] dark:bg-card/85",
].join(" ");

export const tbHeader = ["flex items-center justify-between gap-3 px-2.5 py-2.5"].join(" ");

export const tbBody = [
  "flex flex-col gap-3 rounded-[14px] bg-card px-4 py-3.5 shadow-2xs ring-1 ring-border/75 dark:bg-card/95",
].join(" ");

export const tbIconBadge = [
  "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-card text-success ring-1 ring-border/80 shadow-2xs",
].join(" ");

export const tbActionBtn = [
  "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-card px-2.5",
  "text-xs font-medium text-card-foreground ring-1 ring-border/85 shadow-2xs transition-colors hover:bg-muted",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/tb:rounded-full",
].join(" ");
export type TokenBudgetSurface = "clean" | "classic";

export interface BudgetRun {
  id: string;
  tokens: number;
  model?: string;
  label?: string;
}

export interface BudgetModel {
  id: string;
  name: string;
  color?: string;
}

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface TokenBudgetData {
  runs: readonly BudgetRun[];
  limit: number;
  models: readonly BudgetModel[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface TokenBudgetLabels extends DataStateLabels {
  defaultTitle: string;
  action: string;
  avgUnit: string;
  limitTag: string;
  overCount: (count: number) => string;
  withinBudget: string;
  unknownModel: string;
  runFallback: (index: number) => string;
  overBy: (diff: string) => string;
  barAriaLabel: (name: string, model: string, value: string, over: boolean) => string;
  moreModels: (count: number) => string;
}

export interface TokenBudgetBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 卡片标题，非成功态下保持可见 */
  title?: ReactNode;
  /** 标题左侧自定义图标 */
  icon?: ReactNode;
  /** 外观风格 */
  surface?: TokenBudgetSurface;
  /** 模型未指定 color 时依次使用的颜色列表 */
  palette?: readonly string[];
  /** 受控的当前选中运行 ID */
  selectedRunId?: string | null;
  /** 非受控的初始选中运行 ID */
  defaultSelectedRunId?: string | null;
  /** 选中柱条变更时回调（取消选中时为 null） */
  onSelectedRunIdChange?: (runId: string | null, run: BudgetRun | null) => void;
  /** 标题栏右上角动作按钮回调；未提供时不渲染该按钮 */
  onAction?: () => void;
  /** 覆盖 Token 数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<TokenBudgetLabels>;
}

export type TokenBudgetProps<TSource = TokenBudgetData> = TokenBudgetBaseProps &
  DataSourceProps<TokenBudgetData, TSource>;
function resolveNextBar(key: string, idx: number, total: number): number | "escape" | null {
  if (key === "Escape") return "escape";
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  if (key === "ArrowRight") return Math.min(total - 1, idx + 1);
  if (key === "ArrowLeft") return Math.max(0, idx - 1);
  return null;
}

interface BarColumnProps {
  run: BudgetRun;
  idx: number;
  totalRuns: number;
  limit: number;
  limitPct: number;
  maxScale: number;
  color: string;
  modelLabel: string;
  selected: boolean;
  dimmed: boolean;
  focusable: boolean;
  format: (n: number) => string;
  labels: TokenBudgetLabels;
  onToggle: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
}

function computeBarMetrics(p: BarColumnProps) {
  const safe = Math.max(0, p.run.tokens);
  const over = safe > p.limit;
  const basePct = Math.min(p.limitPct, (Math.min(safe, p.limit) / p.maxScale) * 100);
  const overPct = over ? Math.min(100 - p.limitPct, ((safe - p.limit) / p.maxScale) * 100) : 0;
  const edgeFade = p.totalRuns > 12 && p.idx < 3 ? 0.35 + p.idx * 0.2 : 1;
  const opacity = p.dimmed ? 0.24 : edgeFade;
  const name = p.run.label ?? p.labels.runFallback(p.idx);
  const aria = p.labels.barAriaLabel(name, p.modelLabel, p.format(safe), over);
  return { over, basePct, overPct, opacity, aria };
}

function BarColumn(p: BarColumnProps & { reduced: boolean }) {
  const m = computeBarMetrics(p);
  const delay = p.idx * 0.015;
  const trans = p.reduced ? { duration: 0 } : { duration: 0.28, delay };

  return (
    <button
      type="button"
      data-slot="token-budget-bar"
      data-tb-bar={p.idx}
      tabIndex={p.focusable ? 0 : -1}
      aria-label={m.aria}
      aria-pressed={p.selected}
      onClick={p.onToggle}
      onKeyDown={p.onKeyDown}
      style={{ opacity: m.opacity }}
      className="m-0 relative flex h-full min-w-0 flex-1 cursor-pointer appearance-none flex-col items-center justify-end border-0 bg-transparent p-0 transition-opacity duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
    >
      {m.over && (
        <motion.span
          aria-hidden="true"
          initial={p.reduced ? false : { scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={trans}
          style={{ height: `${Math.max(7, m.overPct)}%`, transformOrigin: "bottom" }}
          className="mb-[2px] w-full max-w-[6px] rounded-t-full rounded-b-[1px] bg-commit-release"
        />
      )}
      <motion.span
        aria-hidden="true"
        initial={p.reduced ? false : { scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={trans}
        style={{
          height: `${Math.max(5, m.basePct)}%`,
          backgroundColor: p.color,
          transformOrigin: "bottom",
        }}
        className={cn(
          "w-full max-w-[6px] transition-[height] duration-(--ui-duration-normal) motion-reduce:transition-none",
          m.over ? "rounded-b-full" : "rounded-full",
        )}
      />
    </button>
  );
}

interface BudgetBarsProps {
  runs: readonly BudgetRun[];
  limit: number;
  maxScale: number;
  colorMap: Map<string, string>;
  modelNames: Map<string, string>;
  selectedIdx: number | null;
  onSelect: (idx: number | null) => void;
  format: (n: number) => string;
  labels: TokenBudgetLabels;
}

function handleBarNav(
  e: KeyboardEvent<HTMLButtonElement>,
  idx: number,
  total: number,
  onSelect: (next: number | null) => void,
) {
  const next = resolveNextBar(e.key, idx, total);
  if (next === null) return;
  e.preventDefault();
  if (next === "escape") {
    onSelect(null);
    return;
  }
  onSelect(next);
  const target = e.currentTarget.parentElement?.querySelector<HTMLButtonElement>(
    `[data-tb-bar="${next}"]`,
  );
  target?.focus();
}

function BudgetYAxis({ limitLabel, limitPct }: { limitLabel: string; limitPct: number }) {
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-8 shrink-0 flex-col justify-between text-[10.5px] tabular-nums"
    >
      <span
        style={{ transform: `translateY(${Math.max(0, 100 - limitPct) * 0.35}px)` }}
        className="font-medium text-commit-release"
      >
        {limitLabel}
      </span>
      <span className="text-muted-foreground">0</span>
    </div>
  );
}

function BudgetBars(props: BudgetBarsProps) {
  const { runs, limit, maxScale, colorMap, modelNames, selectedIdx, onSelect, format, labels } =
    props;
  const reduced = Boolean(useReducedMotion());
  const limitPct = Math.min(88, (limit / maxScale) * 100);
  const focusIdx = selectedIdx ?? Math.max(0, runs.length - 1);

  return (
    <div data-slot="token-budget-bars" className="relative flex h-[4.5rem] items-end gap-2 pt-1">
      <BudgetYAxis limitLabel={format(limit)} limitPct={limitPct} />
      <div className="relative flex h-full min-w-0 flex-1 items-end gap-[3px]">
        <span
          aria-hidden="true"
          style={{ bottom: `${limitPct}%` }}
          className="pointer-events-none absolute inset-x-0 z-[1] h-px bg-commit-release/50"
        />
        {runs.map((run, idx) => (
          <BarColumn
            key={run.id}
            color={(run.model && colorMap.get(run.model)) ?? "var(--ui-muted-foreground)"}
            dimmed={selectedIdx !== null && selectedIdx !== idx}
            focusable={idx === focusIdx}
            format={format}
            idx={idx}
            labels={labels}
            limit={limit}
            limitPct={limitPct}
            maxScale={maxScale}
            modelLabel={(run.model && modelNames.get(run.model)) ?? labels.unknownModel}
            onKeyDown={(e) => handleBarNav(e, idx, runs.length, onSelect)}
            onToggle={() => onSelect(selectedIdx === idx ? null : idx)}
            reduced={reduced}
            run={run}
            selected={selectedIdx === idx}
            totalRuns={runs.length}
          />
        ))}
      </div>
    </div>
  );
}

function BudgetLegend({
  models,
  colorMap,
  labels,
}: {
  models: readonly BudgetModel[];
  colorMap: Map<string, string>;
  labels: TokenBudgetLabels;
}) {
  if (models.length === 0) return null;
  const maxVisible = models.length > 4 ? 3 : 4;
  const shown = models.slice(0, maxVisible);
  const overflow = models.length - shown.length;

  return (
    <div
      data-slot="token-budget-legend"
      className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11.5px] text-muted-foreground"
    >
      {shown.map((m) => (
        <span key={m.id} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            style={{ backgroundColor: colorMap.get(m.id) }}
            className="inline-block h-2 w-2 rounded-[2px]"
          />
          <span>{m.name}</span>
        </span>
      ))}
      {overflow > 0 && <span className="tabular-nums">{labels.moreModels(overflow)}</span>}
    </div>
  );
}
export const DEFAULT_MODEL_PALETTE = [
  "var(--ui-kept)",
  "var(--ui-trail)",
  "var(--ui-context-file)",
  "var(--ui-context-tools)",
  "var(--ui-context-tool)",
] as const;

export const DEFAULT_TOKEN_BUDGET_LABELS: TokenBudgetLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无运行消耗记录",
  defaultTitle: "Token 预算",
  action: "查看",
  avgUnit: "均值 / 次",
  limitTag: "上限",
  overCount: (count) => `${count} 次超限`,
  withinBudget: "全部在预算内",
  unknownModel: "未知模型",
  runFallback: (index) => `运行 #${index + 1}`,
  overBy: (diff) => `（超出 ${diff}）`,
  barAriaLabel: (name, model, value, over) =>
    `${name}，${model}，${value}${over ? "，超出预算上限" : ""}`,
  moreModels: (count) => `+${count} 更多`,
};

export function defaultFormatTokens(n: number): string {
  const safe = Math.max(0, Number.isFinite(n) ? n : 0);
  if (safe >= 1_000_000) return `${(safe / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (safe >= 1_000) return `${Math.round(safe / 1_000)}k`;
  return String(Math.round(safe));
}

export function buildModelColorMap(
  models: readonly BudgetModel[],
  palette: readonly string[] = DEFAULT_MODEL_PALETTE,
): Map<string, string> {
  const colors = palette.length > 0 ? palette : DEFAULT_MODEL_PALETTE;
  const map = new Map<string, string>();
  models.forEach((m, idx) => {
    map.set(m.id, m.color ?? colors[idx % colors.length] ?? "var(--ui-muted-foreground)");
  });
  return map;
}

export function computeChartScale(runs: readonly BudgetRun[], limit: number): number {
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 编译目标为 ES2022，不含 toSorted 类型声明
  const sorted = runs.map((r) => Math.max(0, r.tokens)).sort((a, b) => a - b);
  const p90 = sorted[Math.floor(sorted.length * 0.9)] ?? 0;
  return Math.max(limit * 1.25, p90 * 1.15, 1);
}

export function computeAvg(runs: readonly BudgetRun[]): number {
  if (runs.length === 0) return 0;
  return runs.reduce((acc, item) => acc + Math.max(0, item.tokens), 0) / runs.length;
}
function SummaryStrip(props: {
  avg: number;
  limit: number;
  overCount: number;
  format: (n: number) => string;
  labels: TokenBudgetLabels;
}) {
  const { avg, limit, overCount, format, labels } = props;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-baseline gap-1.5">
        <span className="text-[1.35rem] leading-none font-semibold tracking-tight text-card-foreground tabular-nums">
          {format(avg)}
        </span>
        <span className="text-xs text-muted-foreground">{labels.avgUnit}</span>
      </div>
      <div className="hidden flex-1 items-center gap-2 @min-[24rem]/tb:flex">
        <span aria-hidden="true" className="h-px flex-1 bg-border/80" />
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-card px-2 py-0.5 text-[10.5px] font-medium tracking-wide ring-1 ring-border">
          <span className="text-muted-foreground">{labels.limitTag}</span>
          <span aria-hidden="true" className="text-muted-foreground">
            ·
          </span>
          <span className="text-commit-release tabular-nums">{format(limit).toUpperCase()}</span>
        </span>
        <span aria-hidden="true" className="h-px flex-1 bg-border/80" />
      </div>
      <span
        className={cn(
          "text-xs font-medium tabular-nums",
          overCount > 0 ? "text-commit-release" : "text-muted-foreground",
        )}
      >
        {overCount > 0 ? labels.overCount(overCount) : labels.withinBudget}
      </span>
    </div>
  );
}

function SelectedRunNotice(props: {
  run: BudgetRun;
  index: number;
  limit: number;
  modelName: string;
  format: (n: number) => string;
  labels: TokenBudgetLabels;
}) {
  const over = props.run.tokens > props.limit;
  return (
    <div
      data-slot="token-budget-detail"
      aria-live="polite"
      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/65 px-2.5 py-1.5 text-xs ring-1 ring-border/70"
    >
      <span className="font-medium text-card-foreground">
        {props.run.label ?? props.labels.runFallback(props.index)}
        <span className="ml-1.5 font-normal text-muted-foreground">· {props.modelName}</span>
      </span>
      <span
        className={cn(
          "font-semibold tabular-nums",
          over ? "text-commit-release" : "text-card-foreground",
        )}
      >
        {props.format(props.run.tokens)}
        {over ? props.labels.overBy(props.format(props.run.tokens - props.limit)) : ""}
      </span>
    </div>
  );
}

function BudgetHeader(props: {
  titleId: string;
  title: ReactNode;
  icon?: ReactNode;
  actionLabel: string;
  onAction?: () => void;
}) {
  return (
    <div data-slot="token-budget-header" className={tbHeader}>
      <div className="flex min-w-0 items-center gap-2">
        <span aria-hidden="true" className={tbIconBadge}>
          {props.icon ?? <Coins size={13} />}
        </span>
        <span
          id={props.titleId}
          className="truncate text-[13.5px] leading-5 font-semibold text-card-foreground"
        >
          {props.title}
        </span>
      </div>
      {props.onAction && (
        <button type="button" onClick={props.onAction} className={tbActionBtn}>
          <span>{props.actionLabel}</span>
          <ArrowRight size={12} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function stripBudgetProps<TSource>(raw: TokenBudgetProps<TSource>) {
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
    icon: _icon,
    surface: _surface,
    palette: _palette,
    selectedRunId: _selectedRunId,
    defaultSelectedRunId: _defaultSelectedRunId,
    onSelectedRunIdChange: _onSelectedRunIdChange,
    onAction: _onAction,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = raw;
  return rest;
}

function useSelectedRun(props: TokenBudgetBaseProps, runs: readonly BudgetRun[]) {
  const [innerId, setInnerId] = useState<string | null>(props.defaultSelectedRunId ?? null);
  const selectedId = props.selectedRunId !== undefined ? props.selectedRunId : innerId;
  const selectedIdx = useMemo(() => {
    if (!selectedId) return null;
    const idx = runs.findIndex((r) => r.id === selectedId);
    return idx >= 0 ? idx : null;
  }, [runs, selectedId]);

  const selectIdx = (idx: number | null) => {
    const run = idx !== null ? (runs[idx] ?? null) : null;
    const nextId = run ? run.id : null;
    if (props.selectedRunId === undefined) setInnerId(nextId);
    props.onSelectedRunIdChange?.(nextId, run);
  };

  return { selectedIdx, selectIdx };
}

function useBudgetDerived(data: TokenBudgetData, palette: readonly string[] | undefined) {
  const colorMap = useMemo(() => buildModelColorMap(data.models, palette), [data.models, palette]);
  const modelNames = useMemo(() => new Map(data.models.map((m) => [m.id, m.name])), [data.models]);
  const overCount = useMemo(
    () => data.runs.filter((r) => r.tokens > data.limit).length,
    [data.runs, data.limit],
  );
  const maxScale = useMemo(() => computeChartScale(data.runs, data.limit), [data.runs, data.limit]);
  return { colorMap, modelNames, overCount, maxScale };
}

function BudgetBodyContent({
  data,
  props,
  labels,
}: {
  data: TokenBudgetData;
  props: TokenBudgetBaseProps;
  labels: TokenBudgetLabels;
}) {
  const { selectedIdx, selectIdx } = useSelectedRun(props, data.runs);
  const format = props.formatValue ?? defaultFormatTokens;
  const { colorMap, modelNames, overCount, maxScale } = useBudgetDerived(data, props.palette);
  const activeRun = selectedIdx !== null ? data.runs[selectedIdx] : undefined;

  return (
    <>
      <SummaryStrip
        avg={computeAvg(data.runs)}
        format={format}
        limit={data.limit}
        overCount={overCount}
        labels={labels}
      />
      <BudgetBars
        colorMap={colorMap}
        format={format}
        labels={labels}
        limit={data.limit}
        maxScale={maxScale}
        modelNames={modelNames}
        onSelect={selectIdx}
        runs={data.runs}
        selectedIdx={selectedIdx}
      />
      {activeRun && selectedIdx !== null && (
        <SelectedRunNotice
          format={format}
          index={selectedIdx}
          labels={labels}
          limit={data.limit}
          modelName={(activeRun.model && modelNames.get(activeRun.model)) ?? labels.unknownModel}
          run={activeRun}
        />
      )}
      <BudgetLegend colorMap={colorMap} labels={labels} models={data.models} />
    </>
  );
}

export function TokenBudget<TSource = TokenBudgetData>(raw: TokenBudgetProps<TSource>) {
  const adapted = useAdaptedData(raw);
  const isEmpty = !adapted || adapted.runs.length === 0;
  const status = resolveDataStatus(raw.status, isEmpty);
  const titleId = useId();
  const labels = useMemo(() => ({ ...DEFAULT_TOKEN_BUDGET_LABELS, ...raw.labels }), [raw.labels]);

  return (
    <article
      {...stripBudgetProps(raw)}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="token-budget"
      data-surface={raw.surface ?? "clean"}
      data-status={status}
      className={cn(tbRoot, raw.className)}
    >
      <div data-slot="token-budget-frame" className={tbFrame}>
        <BudgetHeader
          titleId={titleId}
          actionLabel={labels.action}
          icon={raw.icon}
          onAction={raw.onAction}
          title={raw.title ?? labels.defaultTitle}
        />
        <div data-slot="token-budget-body" className={tbBody}>
          <DataState
            status={status}
            error={raw.error}
            onRetry={raw.onRetry}
            loadingState={raw.loadingState}
            emptyState={raw.emptyState}
            errorState={raw.errorState}
            labels={labels}
            skeletonRows={3}
          >
            {adapted && <BudgetBodyContent data={adapted} props={raw} labels={labels} />}
          </DataState>
        </div>
      </div>
    </article>
  );
}
