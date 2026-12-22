// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * CompactBreakdown：紧凑构成拆解卡片。分项数据由使用者提供（data，可经 adapter 转换），
 * 组件负责渲染周期切换、滚动总计、堆叠条、排名列表、加载 / 空 / 错误状态与分项选择回调。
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
import { ArrowDown, ArrowUp } from "lucide-react";
import { animate, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const cbRoot =
  "group/cb @container/cb w-full max-w-[22.5rem] font-sans text-card-foreground antialiased";

export const cbFrame = [
  "overflow-hidden rounded-xl border border-border/80 bg-card shadow-[var(--ui-shadow-sm)]",
  "group-data-[surface=classic]/cb:rounded-[20px] group-data-[surface=classic]/cb:border-border/85 group-data-[surface=classic]/cb:bg-muted/85 group-data-[surface=classic]/cb:p-1 group-data-[surface=classic]/cb:shadow-none",
].join(" ");

export const cbInner = [
  "bg-card px-4 pt-4 pb-2.5",
  "group-data-[surface=classic]/cb:rounded-2xl group-data-[surface=classic]/cb:border group-data-[surface=classic]/cb:border-border/75 group-data-[surface=classic]/cb:px-3.5 group-data-[surface=classic]/cb:pt-3 group-data-[surface=classic]/cb:pb-2 group-data-[surface=classic]/cb:shadow-2xs",
].join(" ");

export const cbFoot = [
  "flex items-center justify-between gap-2 border-t border-border/65 px-4 py-2.5 text-xs text-muted-foreground",
  "group-data-[surface=classic]/cb:border-t-0 group-data-[surface=classic]/cb:px-3 group-data-[surface=classic]/cb:py-2",
].join(" ");

export const cbSwitchWrap = [
  "m-0 inline-flex shrink-0 items-center gap-1 border-0 p-0",
  "group-data-[surface=classic]/cb:gap-0.5 group-data-[surface=classic]/cb:rounded-[10px] group-data-[surface=classic]/cb:bg-muted group-data-[surface=classic]/cb:p-0.5",
].join(" ");

export const cbSwitchBtn = [
  "relative m-0 inline-flex h-7 cursor-pointer appearance-none items-center justify-center rounded-md border border-border/65 bg-transparent px-2.5 text-xs font-medium text-muted-foreground transition-colors",
  "hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "data-[active=true]:border-transparent data-[active=true]:text-card-foreground",
  "group-data-[surface=classic]/cb:h-6 group-data-[surface=classic]/cb:rounded-lg group-data-[surface=classic]/cb:border-0 group-data-[surface=classic]/cb:px-2",
].join(" ");

export const cbDeltaBadge = [
  "inline-flex h-5 shrink-0 items-center gap-0.5 rounded-[5px] px-1.5 text-xs font-medium tabular-nums",
  "group-data-[surface=classic]/cb:rounded-full",
].join(" ");
export type CompactBreakdownSurface = "clean" | "classic";

export interface CompactBreakdownItem {
  /** 跨周期保持连续动画的稳定标识，省略时回退为 label */
  id?: string;
  label: string;
  value: number;
  /** 可选自定义颜色（推荐使用 --ui-* 变量） */
  color?: string;
}

/** 组件数据模型：分项列表；堆叠条保留原始顺序，明细列表按 value 降序排名 */
export type CompactBreakdownData = readonly CompactBreakdownItem[];

export interface CompactBreakdownPeriod {
  id: string;
  label: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface CompactBreakdownLabels extends DataStateLabels {
  /** 默认态大数字下方的说明 */
  total: string;
  /** 周期切换组的读屏名称 */
  periodGroup: string;
  /** 默认底部栏中最大占比项前的说明 */
  largest: string;
  /** 读屏摘要：总计与环比 */
  totalSummary: (label: string, value: string, delta?: number) => string;
  /** 读屏摘要：当前聚焦分项 */
  itemSummary: (label: string, value: string, share: number) => string;
}

export interface CompactBreakdownBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  /** 卡片标题，默认“占比分布” */
  title?: ReactNode;
  /** 周期切换选项；省略时不渲染切换器 */
  periods?: readonly CompactBreakdownPeriod[];
  /** 受控当前周期 ID */
  period?: string;
  /** 非受控初始周期 ID */
  defaultPeriod?: string;
  /** 周期切换回调 */
  onPeriodChange?: (periodId: string) => void;
  /** 较上期变化百分比（如 12.4 或 -3.2），在总计右侧展示增减徽标 */
  delta?: number;
  /** 数值格式化函数，统一作用于大数字、分项值与悬停预览 */
  formatValue?: (value: number) => string;
  /** 底部栏内容；省略时默认显示“最大占比：<首项>”，传 null 隐藏 */
  footer?: ReactNode | null;
  /** 视觉表面：clean（极简单层卡）或 classic（外层灰托盘嵌卡），默认 clean */
  surface?: CompactBreakdownSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<CompactBreakdownLabels>;
  /** 点击明细行时回调原始分项数据 */
  onItemSelect?: (item: CompactBreakdownItem) => void;
}

export type CompactBreakdownProps<TSource = CompactBreakdownData> = CompactBreakdownBaseProps &
  DataSourceProps<CompactBreakdownData, TSource>;
function RollingMetricNumber({
  value,
  format,
  reduced,
  className,
}: {
  value: number;
  format: (v: number) => string;
  reduced: boolean;
  className?: string;
}) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const prevRef = useRef(value);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;
    if (reduced) {
      prevRef.current = value;
      el.textContent = format(value);
      return;
    }
    const from = prevRef.current;
    prevRef.current = value;
    const ctrl = animate(from, value, {
      duration: 0.34,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        el.textContent = format(latest);
      },
    });
    return () => ctrl.stop();
  }, [value, format, reduced]);

  return (
    <span aria-hidden="true" className={className} ref={spanRef}>
      {format(value)}
    </span>
  );
}

function DeltaBadge({ delta, reduced }: { delta: number; reduced: boolean }) {
  const up = delta >= 0;
  const formatted = `${Math.abs(delta).toFixed(delta % 1 === 0 ? 0 : 1)}%`;
  return (
    <motion.span
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        cbDeltaBadge,
        up ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive",
      )}
      data-up={up ? "true" : "false"}
      initial={reduced ? false : { opacity: 0, scale: 0.92 }}
      transition={reduced ? { duration: 0 } : { duration: 0.22 }}
    >
      {up ? (
        <ArrowUp aria-hidden="true" className="size-3 shrink-0" />
      ) : (
        <ArrowDown aria-hidden="true" className="size-3 shrink-0" />
      )}
      <span>{formatted}</span>
    </motion.span>
  );
}
export const DEFAULT_COMPACT_BREAKDOWN_LABELS: CompactBreakdownLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无分项数据",
  total: "总计",
  periodGroup: "统计周期",
  largest: "最大占比：",
  totalSummary: (label, value, delta) =>
    delta === undefined
      ? `${label}：${value}`
      : `${label}：${value}，环比 ${delta >= 0 ? "+" : ""}${delta}%`,
  itemSummary: (label, value, share) => `${label}：${value}，占比 ${share}%`,
};

interface NormalizedBreakdownItem {
  key: string;
  source: CompactBreakdownItem;
  label: string;
  value: number;
  share: number;
  color: string;
}

interface CompactBreakdownModel {
  total: number;
  barItems: readonly NormalizedBreakdownItem[];
  rankedItems: readonly NormalizedBreakdownItem[];
  largest: NormalizedBreakdownItem | null;
}

const CLEAN_CB_PALETTE = [
  "var(--ui-trail-strong)",
  "color-mix(in oklab, var(--ui-trail) 76%, var(--ui-card))",
  "color-mix(in oklab, var(--ui-trail) 50%, var(--ui-card))",
  "color-mix(in oklab, var(--ui-trail) 28%, var(--ui-card))",
  "color-mix(in oklab, var(--ui-foreground) 22%, var(--ui-card))",
  "var(--ui-context-file)",
  "var(--ui-context-tool)",
] as const;

const CLASSIC_CB_PALETTE = [
  "var(--ui-trail)",
  "var(--ui-window-tools)",
  "var(--ui-window-files)",
  "color-mix(in oklab, var(--ui-foreground) 34%, var(--ui-card))",
  "color-mix(in oklab, var(--ui-foreground) 18%, var(--ui-card))",
  "var(--ui-context-file)",
  "var(--ui-context-tool)",
] as const;

/** 默认数值格式：千分位整数；可经 formatValue 覆盖 */
function defaultFormatCompactNumber(value: number): string {
  return new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 0 }).format(Math.round(value));
}

function buildCompactBreakdownModel(
  items: readonly CompactBreakdownItem[],
  surface: CompactBreakdownSurface,
): CompactBreakdownModel {
  const palette = surface === "classic" ? CLASSIC_CB_PALETTE : CLEAN_CB_PALETTE;
  const total = items.reduce((sum, item) => sum + Math.max(0, item.value), 0);

  const barItems: NormalizedBreakdownItem[] = items.map((item, idx) => {
    const val = Math.max(0, item.value);
    const share = total > 0 ? Math.round((val / total) * 100) : 0;
    return {
      key: item.id ?? item.label,
      source: item,
      label: item.label,
      value: val,
      share,
      color: item.color ?? palette[idx % palette.length] ?? "var(--ui-trail)",
    };
  });

  const rankedItems = barItems
    .slice()
    // oxlint-disable-next-line unicorn/no-array-sort -- ES2022 目标不含 toSorted
    .sort((a, b) => b.value - a.value);

  return {
    total,
    barItems,
    rankedItems,
    largest: rankedItems[0] ?? null,
  };
}
function resolveNextPeriod(
  periods: readonly CompactBreakdownPeriod[],
  activeId: string,
  key: string,
): string | null {
  const idx = periods.findIndex((p) => p.id === activeId);
  if (idx === -1) return null;
  const targetIdx: Record<string, number> = {
    ArrowRight: (idx + 1) % periods.length,
    ArrowLeft: (idx - 1 + periods.length) % periods.length,
    Home: 0,
    End: periods.length - 1,
  };
  const next = targetIdx[key];
  return next === undefined ? null : (periods[next]?.id ?? null);
}

interface PeriodSwitchProps {
  periods: readonly CompactBreakdownPeriod[];
  legend: string;
  activeId: string;
  surface: CompactBreakdownSurface;
  reduced: boolean;
  onSelect: (id: string) => void;
}

function PeriodSwitch({
  periods,
  legend,
  activeId,
  surface,
  reduced,
  onSelect,
}: PeriodSwitchProps) {
  const pillId = useId();
  const handleKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const next = resolveNextPeriod(periods, activeId, e.key);
    if (next) {
      e.preventDefault();
      onSelect(next);
    }
  };
  const pillCls = surface === "classic" ? "bg-card shadow-2xs" : "bg-muted/85";
  const pillTrans = reduced
    ? { duration: 0 }
    : { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <fieldset className={cbSwitchWrap}>
      <legend className="sr-only">{legend}</legend>
      {periods.map((period) => {
        const active = period.id === activeId;
        return (
          <button
            aria-pressed={active}
            className={cbSwitchBtn}
            data-active={active}
            key={period.id}
            onClick={() => onSelect(period.id)}
            onKeyDown={handleKey}
            type="button"
          >
            {active ? (
              <motion.span
                aria-hidden="true"
                className={cn("pointer-events-none absolute inset-0 rounded-[inherit]", pillCls)}
                layoutId={reduced ? undefined : pillId}
                transition={pillTrans}
              />
            ) : null}
            <span className="relative z-[1]">{period.label}</span>
          </button>
        );
      })}
    </fieldset>
  );
}

function getSegmentRadius(classic: boolean, isFirst: boolean, isLast: boolean) {
  return cn(
    classic ? "rounded-[2.5px]" : "rounded-[1.5px]",
    isFirst && (classic ? "rounded-l-[4px]" : "rounded-l-[3px]"),
    isLast && (classic ? "rounded-r-[4px]" : "rounded-r-[3px]"),
  );
}

function StackedBarSegment({
  item,
  classic,
  isFirst,
  isLast,
  isActive,
  isDimmed,
  reduced,
  onHover,
}: {
  item: NormalizedBreakdownItem;
  classic: boolean;
  isFirst: boolean;
  isLast: boolean;
  isActive: boolean;
  isDimmed: boolean;
  reduced: boolean;
  onHover: (key: string | null) => void;
}) {
  const dimmedOpacity = classic ? 0.25 : 0.3;
  return (
    <motion.div
      animate={{ opacity: isDimmed ? dimmedOpacity : 1, scaleY: isActive ? 1.5 : 1 }}
      className={cn(
        "h-full min-w-[3px] cursor-pointer",
        getSegmentRadius(classic, isFirst, isLast),
      )}
      layout={!reduced}
      onMouseEnter={() => onHover(item.key)}
      onMouseLeave={() => onHover(null)}
      style={{ backgroundColor: item.color, flexBasis: 0, flexGrow: Math.max(0.01, item.value) }}
      transition={reduced ? { duration: 0 } : { duration: 0.22, ease: "easeOut" }}
    />
  );
}

function BreakdownStackedBar({
  items,
  activeKey,
  surface,
  reduced,
  onHover,
}: {
  items: readonly NormalizedBreakdownItem[];
  activeKey: string | null;
  surface: CompactBreakdownSurface;
  reduced: boolean;
  onHover: (key: string | null) => void;
}) {
  const classic = surface === "classic";
  return (
    <div
      aria-hidden="true"
      data-slot="compact-breakdown-bar"
      className={cn("mt-4 flex w-full items-center gap-0.5", classic ? "h-2" : "h-1.5")}
    >
      {items.map((item, idx) => (
        <StackedBarSegment
          classic={classic}
          isActive={activeKey === item.key}
          isDimmed={activeKey !== null && activeKey !== item.key}
          isFirst={idx === 0}
          isLast={idx === items.length - 1}
          item={item}
          key={item.key}
          onHover={onHover}
          reduced={reduced}
        />
      ))}
    </div>
  );
}

interface RankedListRowProps {
  item: NormalizedBreakdownItem;
  isActive: boolean;
  isDimmed: boolean;
  format: (v: number) => string;
  reduced: boolean;
  onHover: (key: string | null) => void;
  onSelect?: (item: CompactBreakdownItem) => void;
}

function RankedListRow(props: RankedListRowProps) {
  const { item, isActive, isDimmed, format, reduced, onHover, onSelect } = props;
  return (
    <motion.li
      layout={reduced ? false : "position"}
      transition={reduced ? { duration: 0 } : { duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
    >
      <button
        className={cn(
          "m-0 -mx-2 flex h-8 w-[calc(100%+1rem)] cursor-pointer appearance-none items-center gap-2.5 rounded-md border-0 bg-transparent px-2 text-left font-sans text-[13px] transition-opacity duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
          isActive && "bg-muted/65",
          isDimmed && "opacity-45",
        )}
        data-slot="compact-breakdown-row"
        onBlur={() => onHover(null)}
        onClick={onSelect ? () => onSelect(item.source) : undefined}
        onFocus={() => onHover(item.key)}
        onMouseEnter={() => onHover(item.key)}
        onMouseLeave={() => onHover(null)}
        type="button"
      >
        <span
          aria-hidden="true"
          className="size-2 shrink-0 rounded-[2px]"
          style={{ backgroundColor: item.color }}
        />
        <span className="min-w-0 flex-1 truncate text-card-foreground">{item.label}</span>
        <span className="shrink-0 font-medium tabular-nums text-card-foreground">
          {format(item.value)}
        </span>
        <span className="hidden w-9 shrink-0 text-right text-xs tabular-nums text-muted-foreground @min-[16rem]/cb:inline">
          {item.share}%
        </span>
      </button>
    </motion.li>
  );
}

function BreakdownRankedList({
  items,
  activeKey,
  format,
  reduced,
  onHover,
  onSelect,
}: {
  items: readonly NormalizedBreakdownItem[];
  activeKey: string | null;
  format: (v: number) => string;
  reduced: boolean;
  onHover: (key: string | null) => void;
  onSelect?: (item: CompactBreakdownItem) => void;
}) {
  return (
    <ul className="m-0 mt-2.5 flex list-none flex-col p-0" data-slot="compact-breakdown-list">
      {items.map((item) => (
        <RankedListRow
          format={format}
          isActive={activeKey === item.key}
          isDimmed={activeKey !== null && activeKey !== item.key}
          item={item}
          key={item.key}
          onHover={onHover}
          onSelect={onSelect}
          reduced={reduced}
        />
      ))}
    </ul>
  );
}
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: CompactBreakdownProps<TSource>) {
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
    periods: _periods,
    period: _period,
    defaultPeriod: _defaultPeriod,
    onPeriodChange: _onPeriodChange,
    delta: _delta,
    formatValue: _formatValue,
    footer: _footer,
    surface: _surface,
    labels: _labels,
    onItemSelect: _onItemSelect,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface BreakdownView {
  labels: CompactBreakdownLabels;
  format: (value: number) => string;
  surface: CompactBreakdownSurface;
  reduced: boolean;
}

interface MetricHeroProps {
  activeItem: NormalizedBreakdownItem | null;
  total: number;
  delta?: number;
  view: BreakdownView;
}

function MetricHero({ activeItem, total, delta, view }: MetricHeroProps) {
  const { labels, format, reduced } = view;
  const srSummary = activeItem
    ? labels.itemSummary(activeItem.label, format(activeItem.value), activeItem.share)
    : labels.totalSummary(labels.total, format(total), delta);

  return (
    <div className="mt-3.5" data-slot="compact-breakdown-metric">
      <span className="sr-only">{srSummary}</span>
      <div className="flex items-center gap-2">
        <RollingMetricNumber
          className="text-2xl leading-8 font-semibold tracking-tight tabular-nums text-card-foreground group-data-[surface=classic]/cb:text-[26px]"
          format={format}
          reduced={reduced}
          value={activeItem ? activeItem.value : total}
        />
        {!activeItem && delta !== undefined ? <DeltaBadge delta={delta} reduced={reduced} /> : null}
      </div>
      <div
        aria-hidden="true"
        className="mt-0.5 flex h-4 items-center gap-1.5 text-xs text-muted-foreground"
      >
        {activeItem ? (
          <>
            <span
              className="inline-block size-2 shrink-0 rounded-[2px]"
              style={{ backgroundColor: activeItem.color }}
            />
            <span className="truncate">
              {activeItem.label} · {activeItem.share}%
            </span>
          </>
        ) : (
          <span>{labels.total}</span>
        )}
      </div>
    </div>
  );
}

function resolveFooter(
  rawFooter: ReactNode | null | undefined,
  largest: NormalizedBreakdownItem | null,
  labels: CompactBreakdownLabels,
) {
  if (rawFooter !== undefined) return rawFooter;
  if (!largest) return null;
  return (
    <span>
      {labels.largest}
      <strong className="font-semibold text-card-foreground">{largest.label}</strong>
    </span>
  );
}

function CompactHeader({ props, view }: { props: CompactBreakdownBaseProps; view: BreakdownView }) {
  const { periods, period, defaultPeriod, onPeriodChange } = props;
  const [innerPeriod, setInnerPeriod] = useState(defaultPeriod ?? periods?.[0]?.id ?? "");
  const select = (next: string) => {
    if (period === undefined) setInnerPeriod(next);
    onPeriodChange?.(next);
  };
  return (
    <div className="flex items-center justify-between gap-3" data-slot="compact-breakdown-header">
      <p className="m-0 truncate text-[15px] leading-6 font-semibold tracking-tight text-card-foreground group-data-[surface=classic]/cb:text-[13.5px]">
        {props.title ?? "占比分布"}
      </p>
      {periods && periods.length > 0 ? (
        <PeriodSwitch
          activeId={period ?? innerPeriod}
          legend={view.labels.periodGroup}
          onSelect={select}
          periods={periods}
          reduced={view.reduced}
          surface={view.surface}
        />
      ) : null}
    </div>
  );
}

interface BreakdownContentProps {
  model: CompactBreakdownModel;
  props: CompactBreakdownBaseProps;
  view: BreakdownView;
}

function BreakdownContent({ model, props, view }: BreakdownContentProps) {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const activeItem = activeKey ? (model.barItems.find((i) => i.key === activeKey) ?? null) : null;
  return (
    <>
      <MetricHero activeItem={activeItem} delta={props.delta} total={model.total} view={view} />
      <BreakdownStackedBar
        activeKey={activeKey}
        items={model.barItems}
        onHover={setActiveKey}
        reduced={view.reduced}
        surface={view.surface}
      />
      <BreakdownRankedList
        activeKey={activeKey}
        format={view.format}
        items={model.rankedItems}
        onHover={setActiveKey}
        onSelect={props.onItemSelect}
        reduced={view.reduced}
      />
    </>
  );
}

function useBreakdownView(props: CompactBreakdownBaseProps): BreakdownView {
  const reduced = Boolean(useReducedMotion());
  const labels = useMemo(
    () => ({ ...DEFAULT_COMPACT_BREAKDOWN_LABELS, ...props.labels }),
    [props.labels],
  );
  return {
    labels,
    format: props.formatValue ?? defaultFormatCompactNumber,
    surface: props.surface ?? "clean",
    reduced,
  };
}

const EMPTY_DATA: CompactBreakdownData = [];

export function CompactBreakdown<TSource = CompactBreakdownData>(
  props: CompactBreakdownProps<TSource>,
) {
  const data = useAdaptedData(props);
  const status: DataStatus = resolveDataStatus(props.status, !data || data.length === 0);
  const view = useBreakdownView(props);
  const model = useMemo(
    () => buildCompactBreakdownModel(data ?? EMPTY_DATA, view.surface),
    [data, view.surface],
  );
  const footerContent =
    status === "success" ? resolveFooter(props.footer, model.largest, view.labels) : null;
  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={status === "loading" || undefined}
      className={cn(cbRoot, props.className)}
      data-slot="compact-breakdown"
      data-status={status}
      data-surface={view.surface}
    >
      <div className={cbFrame}>
        <div className={cbInner}>
          <CompactHeader props={props} view={view} />
          <DataState
            className="mt-3"
            emptyState={props.emptyState}
            error={props.error}
            errorState={props.errorState}
            labels={view.labels}
            loadingState={props.loadingState}
            onRetry={props.onRetry}
            status={status}
          >
            <BreakdownContent model={model} props={props} view={view} />
          </DataState>
        </div>
        {footerContent !== null ? (
          <div className={cbFoot} data-slot="compact-breakdown-footer">
            {footerContent}
          </div>
        ) : null}
      </div>
    </div>
  );
}
