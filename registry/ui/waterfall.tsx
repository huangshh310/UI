// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Waterfall：智能体多步调用耗时火焰图与嵌套追踪瀑布流。数据由使用者提供（data，可经 adapter 转换），
 * 数据区域支持加载 / 空 / 错误状态，标题与展开控制栏在各状态下保持可见。
 * 遵循 WAI-ARIA treegrid 键盘导航规范，支持嵌套调用展开、里程碑标记与时间窗口缩放。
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
import {
  Waterfall as SdkWaterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallIndicator,
  WaterfallMark,
  WaterfallRow,
  WaterfallRowHeader,
  WaterfallTick,
  createWaterfallController,
  type WaterfallController,
  type WaterfallData,
  type WaterfallDataItem,
  type WaterfallDataRow,
  visibleWaterfallRows,
} from "@ui-sdk/react/waterfall";
import { cva } from "class-variance-authority";
import { ChevronRight, ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import { type ComponentProps, type ReactNode, useMemo, useState } from "react";

export const DEFAULT_WATERFALL_LABELS: WaterfallLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无调用步骤",
  title: "调用追踪",
  region: "调用耗时瀑布流",
  expandAll: "全部展开",
  collapseAll: "全部折叠",
  nameColumn: "调用步骤",
  metaColumn: "指标",
  timelineColumn: "时间轴",
  noMeta: "—",
};

export const waterfallGridVariants = cva("grid items-center", {
  variants: {
    hasMeta: {
      true: "grid-cols-[minmax(116px,1.1fr)_76px_minmax(120px,1.75fr)] @lg:grid-cols-[minmax(160px,1.15fr)_88px_minmax(180px,2fr)]",
      false:
        "grid-cols-[minmax(120px,1.15fr)_minmax(140px,2fr)] @lg:grid-cols-[minmax(160px,1.15fr)_minmax(200px,2.2fr)]",
    },
  },
  defaultVariants: {
    hasMeta: false,
  },
});

export const WATERFALL_SHELL_CLASS =
  "@container flex w-full min-w-0 flex-col overflow-hidden rounded-[22px] border border-solid border-border/85 bg-card p-3 font-sans text-card-foreground shadow-lg dark:border-white/10";

export const WATERFALL_TOOLBAR_CLASS = "flex items-center justify-between gap-2 px-2.5 pt-1 pb-2.5";

export const WATERFALL_CONTROL_BTN_CLASS =
  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-solid border-border/80 bg-background px-3 font-sans text-xs font-medium text-foreground shadow-2xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/75 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring dark:border-white/12";

export const WATERFALL_HEADER_ROW_CLASS =
  "mb-1 rounded-xl bg-muted/55 text-[11px] font-medium text-muted-foreground dark:bg-white/[0.04]";

export const WATERFALL_ROW_CLASS =
  "group rounded-lg text-xs transition-colors duration-(--ui-duration-instant) outline-none hover:bg-muted/50 focus-visible:bg-accent/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring data-[selected]:bg-secondary";

export const WATERFALL_ROW_HEADER_CLASS =
  "flex min-w-0 items-center gap-1.5 py-2 pr-2.5 pl-[calc((var(--waterfall-level,1)-1)*14px+10px)] font-medium text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const WATERFALL_INDICATOR_CLASS =
  "inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-transform duration-(--ui-duration-fast) hover:text-foreground data-[expanded]:rotate-90";

export const WATERFALL_META_CELL_CLASS =
  "truncate px-2.5 py-2 text-right font-mono text-[11px] text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const WATERFALL_BAR_CELL_CLASS =
  "relative flex h-9 items-center px-3 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const WATERFALL_TICK_CLASS =
  "pointer-events-none absolute bottom-1 left-(--waterfall-tick) -translate-x-1/2 font-mono text-[10px] leading-none text-muted-foreground whitespace-nowrap";

export const WATERFALL_MARK_CLASS =
  "pointer-events-none absolute top-0 bottom-0 left-(--waterfall-mark) z-10 flex items-start border-l border-dashed border-foreground/35 pl-1 pt-1 font-mono text-[10px] leading-none font-medium text-foreground whitespace-nowrap data-[outside]:hidden";

export const WATERFALL_TONE_BAR_CLASS: Record<WaterfallSpanTone, string> = {
  default: "bg-foreground/75",
  signal: "bg-sky-600 dark:bg-sky-400",
  success: "bg-emerald-600/90 dark:bg-emerald-400/90",
  warning: "bg-palette-amber/90 dark:bg-amber-400/90",
  destructive: "bg-rose-600/90 dark:bg-rose-400/90",
};
export type WaterfallSpanTone = "default" | "signal" | "success" | "warning" | "destructive";

/** 组件数据模型的列表条目：一个调用步骤，children 表示嵌套触发的子级步骤 */
export interface WaterfallItem {
  value: string;
  label: string;
  /** 相对起始毫秒数 */
  start: number;
  /** 持续耗时毫秒数 */
  duration: number;
  /** 耗时条语义色调 */
  tone?: WaterfallSpanTone;
  /** 附加指标文案（如 Token 用量、状态码或缓存命中标记）；任一步骤提供时显示指标列 */
  meta?: string;
  /** 嵌套触发的子级调用步骤 */
  children?: WaterfallItem[];
}

export interface WaterfallMilestone {
  /** 里程碑时刻（毫秒） */
  time: number;
  /** 里程碑标签（如首字到达 TTFT） */
  label: string;
}

/** 组件内部生成的全部文案 */
export interface WaterfallLabels extends DataStateLabels {
  /** 显示控制按钮但未提供 title 时的工具栏标题 */
  title: string;
  /** 未提供 ariaLabel 与 title 时树表的无障碍名称 */
  region: string;
  /** 「全部展开」按钮 */
  expandAll: string;
  /** 「全部折叠」按钮 */
  collapseAll: string;
  /** 步骤列标题 */
  nameColumn: string;
  /** 指标列标题 */
  metaColumn: string;
  /** 时间轴列的读屏名称 */
  timelineColumn: string;
  /** 步骤缺少 meta 时的占位 */
  noMeta: string;
}

export interface WaterfallBaseProps
  extends
    Omit<ComponentProps<"div">, "title" | "children" | "defaultValue" | "onChange" | "onSelect">,
    DataStatusProps {
  /** 树表的无障碍名称；缺省时依次取 title、labels.region */
  ariaLabel?: string;
  /** 可选顶部面板标题 */
  title?: ReactNode;
  /** 是否展示「全部展开 / 全部折叠」控制按钮（仅成功态可用） */
  showControls?: boolean;
  /** 贯穿所有行的时间轴里程碑标记 */
  milestones?: WaterfallMilestone[];
  /** 可视时间范围 [start, end]（毫秒），用于缩放或平移时间窗口 */
  range?: [number, number];
  /** 时间轴最大刻度数，默认 4 */
  maxTicks?: number;
  /** 受控选中步骤 value */
  value?: string | null;
  /** 非受控初始选中步骤 value */
  defaultValue?: string | null;
  /** 选中步骤变化回调 */
  onValueChange?: (value: string | null, item?: WaterfallItem) => void;
  /** 受控展开步骤 value 列表 */
  expanded?: string[];
  /** 非受控初始展开步骤 value 列表 */
  defaultExpanded?: string[];
  /** 展开步骤变化回调 */
  onExpandedChange?: (expanded: string[]) => void;
  /** 自定义耗时文案格式化函数 */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<WaterfallLabels>;
}

export type WaterfallProps<TSource = WaterfallItem[]> = WaterfallBaseProps &
  DataSourceProps<WaterfallItem[], TSource>;
const defaultFormatMs = (ms: number): string => {
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`;
  return `${Math.round(ms)}ms`;
};

const toSdkSpan = (span: WaterfallItem): WaterfallDataItem => ({
  value: span.value,
  label: span.label,
  start: span.start,
  duration: span.duration,
  children: span.children?.map(toSdkSpan),
});

const toSdkWaterfallData = (items: WaterfallItem[]): WaterfallData => items.map(toSdkSpan);

const buildSpanLookup = (items: WaterfallItem[]): Map<string, WaterfallItem> => {
  const map = new Map<string, WaterfallItem>();
  const visit = (list: WaterfallItem[]) => {
    for (const item of list) {
      map.set(item.value, item);
      if (item.children) visit(item.children);
    }
  };
  visit(items);
  return map;
};

const hasAnySpanMeta = (items: WaterfallItem[]): boolean => {
  for (const item of items) {
    if (item.meta) return true;
    if (item.children && hasAnySpanMeta(item.children)) return true;
  }
  return false;
};

const NO_ITEMS: WaterfallItem[] = [];

type WaterfallModelProps = Pick<
  WaterfallBaseProps,
  "defaultExpanded" | "expanded" | "formatDuration"
> & { items: WaterfallItem[] | undefined };

/** 树表渲染所需的派生模型 */
interface WaterfallModel {
  controller: WaterfallController;
  activeExpanded: string[];
  setInnerExpanded: (expanded: string[]) => void;
  formatMs: (ms: number) => string;
  sdkItems: WaterfallData;
  spanLookup: Map<string, WaterfallItem>;
  hasMeta: boolean;
  rows: WaterfallDataRow[];
}

const useWaterfallModel = (props: WaterfallModelProps): WaterfallModel => {
  const items = props.items ?? NO_ITEMS;
  const [controller] = useState(() => createWaterfallController());
  const [innerExpanded, setInnerExpanded] = useState<string[]>(props.defaultExpanded ?? []);
  const activeExpanded = props.expanded ?? innerExpanded;
  const formatMs = props.formatDuration ?? defaultFormatMs;
  const sdkItems = useMemo(() => toSdkWaterfallData(items), [items]);
  const spanLookup = useMemo(() => buildSpanLookup(items), [items]);
  const hasMeta = useMemo(() => hasAnySpanMeta(items), [items]);
  const rows = useMemo(
    () => visibleWaterfallRows(sdkItems, activeExpanded),
    [sdkItems, activeExpanded],
  );

  return {
    controller,
    activeExpanded,
    setInnerExpanded,
    formatMs,
    sdkItems,
    spanLookup,
    hasMeta,
    rows,
  };
};

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeShellProps<TSource>(props: WaterfallProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    ariaLabel: _ariaLabel,
    title: _title,
    showControls: _showControls,
    milestones: _milestones,
    range: _range,
    maxTicks: _maxTicks,
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    expanded: _expanded,
    defaultExpanded: _defaultExpanded,
    onExpandedChange: _onExpandedChange,
    formatDuration: _formatDuration,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}
const WaterfallToolbar = ({
  title,
  showControls,
  disabled,
  controller,
  labels,
}: {
  title?: ReactNode;
  showControls?: boolean;
  disabled: boolean;
  controller: WaterfallController;
  labels: WaterfallLabels;
}) => {
  if (!title && !showControls) return null;
  return (
    <div data-slot="waterfall-toolbar" className={WATERFALL_TOOLBAR_CLASS}>
      <span className="text-xs font-semibold text-foreground">{title ?? labels.title}</span>
      {showControls && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={disabled}
            onClick={() => controller.expandAll()}
            className={WATERFALL_CONTROL_BTN_CLASS}
          >
            <ChevronsUpDown aria-hidden="true" className="size-3.5 text-muted-foreground" />
            {labels.expandAll}
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => controller.collapseAll()}
            className={WATERFALL_CONTROL_BTN_CLASS}
          >
            <ChevronsDownUp aria-hidden="true" className="size-3.5 text-muted-foreground" />
            {labels.collapseAll}
          </button>
        </div>
      )}
    </div>
  );
};

const WaterfallTableHeader = ({
  hasMeta,
  labels,
  maxTicks,
  milestones,
}: {
  hasMeta: boolean;
  labels: WaterfallLabels;
  maxTicks?: number;
  milestones?: WaterfallMilestone[];
}) => (
  <WaterfallHeaderRow
    className={cn(waterfallGridVariants({ hasMeta }), WATERFALL_HEADER_ROW_CLASS)}
  >
    <WaterfallColumnHeader className="px-3 py-2">{labels.nameColumn}</WaterfallColumnHeader>
    {hasMeta && (
      <WaterfallColumnHeader className="px-2.5 py-2 text-right">
        {labels.metaColumn}
      </WaterfallColumnHeader>
    )}
    <WaterfallColumnHeader
      className={cn(
        "relative overflow-hidden px-3 pr-14",
        milestones && milestones.length > 0 ? "h-10" : "h-7",
      )}
    >
      <span className="sr-only">{labels.timelineColumn}</span>
      <WaterfallAxis maxTicks={maxTicks ?? 4} className="relative h-full w-full">
        {(state) =>
          state.ticks.map((t) => (
            <WaterfallTick key={t.time} time={t.time} className={WATERFALL_TICK_CLASS} />
          ))
        }
      </WaterfallAxis>
      {milestones?.map((m) => (
        <WaterfallMark key={`${m.time}-${m.label}`} time={m.time} className={WATERFALL_MARK_CLASS}>
          {m.label}
        </WaterfallMark>
      ))}
    </WaterfallColumnHeader>
  </WaterfallHeaderRow>
);

const WaterfallFlameBar = ({
  tone,
  durationText,
}: {
  tone: WaterfallSpanTone;
  durationText: string;
}) => (
  <WaterfallBar className={WATERFALL_BAR_CELL_CLASS}>
    <span
      aria-hidden="true"
      className="pointer-events-none relative h-4 w-full rounded-sm bg-muted/50"
    >
      <span
        className={cn(
          "absolute inset-y-0.5 left-(--waterfall-start) w-(--waterfall-size) min-w-1 rounded-xs transition-all duration-(--ui-duration-fast)",
          WATERFALL_TONE_BAR_CLASS[tone],
        )}
      />
    </span>
    <span
      aria-hidden="true"
      className="ml-2 w-12 shrink-0 text-right font-mono text-[11px] text-muted-foreground"
    >
      {durationText}
    </span>
  </WaterfallBar>
);

const WaterfallSpanRow = ({
  span,
  hasMeta,
  formatMs,
  noMeta,
}: {
  span: WaterfallItem;
  hasMeta: boolean;
  formatMs: (ms: number) => string;
  noMeta: string;
}) => {
  const hasChildren = Boolean(span.children && span.children.length > 0);
  return (
    <WaterfallRow
      value={span.value}
      className={cn(waterfallGridVariants({ hasMeta }), WATERFALL_ROW_CLASS)}
    >
      <WaterfallRowHeader className={WATERFALL_ROW_HEADER_CLASS}>
        {hasChildren ? (
          <WaterfallIndicator className={WATERFALL_INDICATOR_CLASS}>
            <ChevronRight aria-hidden="true" className="size-3.5" />
          </WaterfallIndicator>
        ) : (
          <span aria-hidden="true" className="inline-block size-4 shrink-0" />
        )}
        <span className="truncate">{span.label}</span>
      </WaterfallRowHeader>
      {hasMeta && (
        <WaterfallCell className={WATERFALL_META_CELL_CLASS}>{span.meta ?? noMeta}</WaterfallCell>
      )}
      <WaterfallFlameBar tone={span.tone ?? "default"} durationText={formatMs(span.duration)} />
    </WaterfallRow>
  );
};

/** 成功态的树表：表头、刻度、里程碑与可见行 */
const WaterfallTable = ({
  props,
  m,
  labels,
}: {
  props: WaterfallBaseProps;
  m: WaterfallModel;
  labels: WaterfallLabels;
}) => (
  <SdkWaterfall
    aria-label={props.ariaLabel ?? (typeof props.title === "string" ? props.title : labels.region)}
    items={m.sdkItems}
    controller={m.controller}
    range={props.range}
    value={props.value}
    defaultValue={props.defaultValue}
    expanded={m.activeExpanded}
    format={m.formatMs}
    onValueChange={(next) => props.onValueChange?.(next, next ? m.spanLookup.get(next) : undefined)}
    onExpandedChange={(next) => {
      if (props.expanded === undefined) m.setInnerExpanded(next);
      props.onExpandedChange?.(next);
    }}
    className="flex w-full flex-col outline-none"
  >
    <WaterfallTableHeader
      hasMeta={m.hasMeta}
      labels={labels}
      maxTicks={props.maxTicks}
      milestones={props.milestones}
    />
    {m.rows.map(({ item }) => {
      const span = m.spanLookup.get(item.value);
      if (!span) return null;
      return (
        <WaterfallSpanRow
          key={span.value}
          span={span}
          hasMeta={m.hasMeta}
          formatMs={m.formatMs}
          noMeta={labels.noMeta}
        />
      );
    })}
  </SdkWaterfall>
);

export function Waterfall<TSource = WaterfallItem[]>(props: WaterfallProps<TSource>) {
  const items = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !items || items.length === 0);
  const m = useWaterfallModel({ ...props, items });
  const labels = useMemo(() => ({ ...DEFAULT_WATERFALL_LABELS, ...props.labels }), [props.labels]);

  return (
    <div
      data-slot="waterfall-shell"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(WATERFALL_SHELL_CLASS, props.className)}
      {...nativeShellProps(props)}
    >
      <WaterfallToolbar
        title={props.title}
        showControls={props.showControls}
        disabled={status !== "success"}
        controller={m.controller}
        labels={labels}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
      >
        <WaterfallTable props={props} m={m} labels={labels} />
      </DataState>
    </div>
  );
}
