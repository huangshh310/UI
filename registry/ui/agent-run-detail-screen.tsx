// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentRunDetailScreen：单次智能体运行步进时间轴详情页。
 * 顶部展示总耗时、费用、Token 总数与运行状态汇总带；主体在共享时间刻度轴上以不同语义色
 * 呈现推理思考、工具调用、子智能体与失败异常横条并支持类型筛选；点击任意步骤在检查器查看
 * 完整输入与输出载荷并支持单步重试。
 */

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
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
import { cva } from "class-variance-authority";
import {
  AlertTriangle,
  Bot,
  Brain,
  Clock,
  Coins,
  Cpu,
  Layers,
  RefreshCw,
  Wrench,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useId, useMemo, useState } from "react";

export const agentRunDetailRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[760px] min-h-[620px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-[620px]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentRunDetailStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      status: {
        running: "bg-info/12 text-info",
        succeeded: "bg-success/12 text-success",
        partial_failed: "bg-warning/14 text-warning",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "succeeded" },
  },
);

export const agentRunSpanFilterChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false: "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
        true: "border-info/30 bg-info/12 text-info",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentRunSpanKindBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      kind: {
        thinking: "bg-info/12 text-info",
        tool_call: "bg-success/12 text-success",
        sub_agent: "bg-warning/14 text-warning",
        failure: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { kind: "thinking" },
  },
);

export const agentRunSpanRowVariants = cva(
  "box-border grid w-full cursor-pointer appearance-none grid-cols-[minmax(168px,230px)_minmax(200px,1fr)_68px] items-center gap-3 border-0 border-b border-border px-4 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "bg-card hover:bg-accent",
        true: "bg-info/12",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentRunSpanBarVariants = cva(
  "box-border absolute top-1.5 bottom-1.5 flex items-center overflow-hidden rounded-md border px-1.5 transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      kind: {
        thinking: "border-info/30 bg-info/12 text-info",
        tool_call: "border-success bg-success/12 text-success",
        sub_agent: "border-warning bg-warning/14 text-warning",
        failure: "border-destructive bg-destructive/12 text-destructive",
      },
      selected: {
        false: "",
        true: "ring-2 ring-ring",
      },
    },
    defaultVariants: { kind: "thinking", selected: false },
  },
);

export const runDetailPrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const runDetailSecondaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const runDetailScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** 单次智能体运行整体状态 */
export type AgentRunDetailStatus = "running" | "succeeded" | "partial_failed" | "failed";

/** 步进时间轴上的步骤语义类型 */
export type AgentRunSpanKind = "thinking" | "tool_call" | "sub_agent" | "failure";

/** 时间轴类型筛选值 */
export type AgentRunSpanFilter = "all" | AgentRunSpanKind;

/** 单个步骤横条（Span）记录 */
export interface AgentRunSpan {
  id: string;
  name: string;
  kind: AgentRunSpanKind;
  startMs: number;
  durationMs: number;
  depth?: number;
  actorName?: string;
  tokens?: number;
  costUsd?: number;
  inputPayload: string;
  outputPayload: string;
  errorMessage?: string;
}

/** 顶部指标汇总数据 */
export interface AgentRunDetailSummary {
  totalDurationMs: number;
  totalCostUsd: number;
  totalTokens: number;
  inputTokens?: number;
  outputTokens?: number;
  status: AgentRunDetailStatus;
}

/** AgentRunDetailScreen 数据模型 */
export interface AgentRunDetailData {
  runId: string;
  title: string;
  subtitle?: string;
  agentName?: string;
  modelName?: string;
  startedAtLabel?: string;
  summary: AgentRunDetailSummary;
  spans: readonly AgentRunSpan[];
}

/** 组件内部全部可见文案与无障碍标签 */
export interface AgentRunDetailLabels extends DataStateLabels {
  defaultTitle: string;
  summaryRegionLabel: string;
  waterfallRegionLabel: string;
  inspectorRegionLabel: string;
  totalDurationLabel: string;
  totalCostLabel: string;
  totalTokensLabel: string;
  runStatusLabel: string;
  tokensBreakdown: (input: string, output: string) => string;
  statusRunning: string;
  statusSucceeded: string;
  statusPartialFailed: string;
  statusFailed: string;
  filterLegend: string;
  filterAll: string;
  kindThinking: string;
  kindToolCall: string;
  kindSubAgent: string;
  kindFailure: string;
  timelineHeaderSpan: string;
  timelineHeaderTrack: string;
  timelineHeaderDuration: string;
  emptySpansHint: string;
  inspectorHeading: string;
  inspectorEmptyHint: string;
  inspectorStartOffsetLabel: string;
  inspectorDurationLabel: string;
  inspectorTokensLabel: string;
  inspectorCostLabel: string;
  inspectorErrorHeading: string;
  inspectorInputHeading: string;
  inspectorOutputHeading: string;
  retrySpanAction: string;
  retriedSpanTag: string;
  distributionChartLabel: string;
}

export interface AgentRunDetailScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控步骤类型筛选 */
  kindFilter?: AgentRunSpanFilter;
  /** 非受控初始步骤类型筛选 */
  defaultKindFilter?: AgentRunSpanFilter;
  /** 切换步骤类型筛选时触发 */
  onKindFilterChange?: (filter: AgentRunSpanFilter) => void;
  /** 受控当前选中的步骤 ID */
  selectedSpanId?: string;
  /** 非受控初始选中的步骤 ID */
  defaultSelectedSpanId?: string;
  /** 点击任意步骤横条选中查看检查器时触发 */
  onSelectSpan?: (span: AgentRunSpan) => void;
  /** 点击步骤检查器重试按钮时触发 */
  onRetrySpan?: (span: AgentRunSpan) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentRunDetailLabels>;
}

export type AgentRunDetailScreenProps<TSource = AgentRunDetailData> =
  AgentRunDetailScreenBaseProps & DataSourceProps<AgentRunDetailData, TSource>;
const RUN_DETAIL_SPAN_KINDS: readonly AgentRunSpanKind[] = [
  "thinking",
  "tool_call",
  "sub_agent",
  "failure",
];

export const DEFAULT_AGENT_RUN_DETAIL_LABELS: AgentRunDetailLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "单次运行步进时间轴",
  summaryRegionLabel: "运行指标汇总带",
  waterfallRegionLabel: "步进时间轴条形图",
  inspectorRegionLabel: "步骤载荷检查器",
  totalDurationLabel: "总耗时",
  totalCostLabel: "运行费用",
  totalTokensLabel: "Token 总数",
  runStatusLabel: "运行状态",
  tokensBreakdown: (input, output) => `入 ${input} · 出 ${output}`,
  statusRunning: "执行中",
  statusSucceeded: "运行成功",
  statusPartialFailed: "部分异常",
  statusFailed: "运行失败",
  filterLegend: "按步骤语义类型筛选时间轴",
  filterAll: "全部",
  kindThinking: "推理思考",
  kindToolCall: "工具调用",
  kindSubAgent: "子智能体",
  kindFailure: "失败异常",
  timelineHeaderSpan: "执行步骤",
  timelineHeaderTrack: "共享时间刻度轴",
  timelineHeaderDuration: "耗时",
  emptySpansHint: "当前筛选类型下暂无步骤记录",
  inspectorHeading: "步骤载荷检查器",
  inspectorEmptyHint: "点击时间轴中任意步骤横条，查看完整输入与输出载荷。",
  inspectorStartOffsetLabel: "起始偏移",
  inspectorDurationLabel: "步骤耗时",
  inspectorTokensLabel: "Token 消耗",
  inspectorCostLabel: "步骤费用",
  inspectorErrorHeading: "异常详情",
  inspectorInputHeading: "完整输入载荷",
  inspectorOutputHeading: "完整输出载荷",
  retrySpanAction: "重试此步骤",
  retriedSpanTag: "已触发重试",
  distributionChartLabel: "各语义类型耗时占比条",
};

const isAgentRunDetailEmpty = (data?: AgentRunDetailData): boolean => {
  if (!data) return true;
  return data.title.trim().length === 0 && data.spans.length === 0;
};

const formatRunDetailNumber = (value: number, formatter?: (v: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const formatRunDetailDuration = (ms: number, formatter?: (v: number) => string): string => {
  if (formatter) return `${formatter(ms)} ms`;
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`;
  return `${Math.round(ms)}ms`;
};

const formatRunDetailCost = (costUsd: number): string => `$${costUsd.toFixed(4)}`;

const getRunDetailStatusLabel = (
  status: AgentRunDetailStatus,
  labels: AgentRunDetailLabels,
): string => {
  const map: Record<AgentRunDetailStatus, string> = {
    running: labels.statusRunning,
    succeeded: labels.statusSucceeded,
    partial_failed: labels.statusPartialFailed,
    failed: labels.statusFailed,
  };
  return map[status];
};

const getRunDetailSpanKindLabel = (
  kind: AgentRunSpanKind,
  labels: AgentRunDetailLabels,
): string => {
  const map: Record<AgentRunSpanKind, string> = {
    thinking: labels.kindThinking,
    tool_call: labels.kindToolCall,
    sub_agent: labels.kindSubAgent,
    failure: labels.kindFailure,
  };
  return map[kind];
};

const getRunDetailKindCssVar = (kind: AgentRunSpanKind): string => {
  const map: Record<AgentRunSpanKind, string> = {
    thinking: "var(--ui-primary)",
    tool_call: "var(--ui-success)",
    sub_agent: "var(--ui-warning)",
    failure: "var(--ui-destructive)",
  };
  return map[kind];
};

const countRunDetailSpanKinds = (
  spans: readonly AgentRunSpan[],
): Record<AgentRunSpanFilter, number> => {
  const counts: Record<AgentRunSpanFilter, number> = {
    all: spans.length,
    thinking: 0,
    tool_call: 0,
    sub_agent: 0,
    failure: 0,
  };
  for (const span of spans) {
    counts[span.kind] += 1;
  }
  return counts;
};

const filterRunDetailSpans = (
  spans: readonly AgentRunSpan[],
  filter: AgentRunSpanFilter,
): readonly AgentRunSpan[] => {
  const sorted = filter === "all" ? [...spans] : spans.filter((span) => span.kind === filter);
  sorted.sort((a, b) => a.startMs - b.startMs);
  return sorted;
};

const computeRunDetailTotalMs = (
  spans: readonly AgentRunSpan[],
  explicitTotalMs: number,
): number => {
  let maxEnd = explicitTotalMs;
  for (const span of spans) {
    const end = span.startMs + span.durationMs;
    if (end > maxEnd) maxEnd = end;
  }
  return Math.max(1, maxEnd);
};

const computeRunDetailTicks = (totalMs: number): readonly { pct: number; ms: number }[] => [
  { pct: 0, ms: 0 },
  { pct: 25, ms: Math.round(totalMs * 0.25) },
  { pct: 50, ms: Math.round(totalMs * 0.5) },
  { pct: 75, ms: Math.round(totalMs * 0.75) },
  { pct: 100, ms: Math.round(totalMs) },
];

const computeSpanBarGeometry = (span: AgentRunSpan, totalMs: number) => {
  const safeTotal = Math.max(1, totalMs);
  const leftPct = Math.min(96, Math.max(0, (span.startMs / safeTotal) * 100));
  const rawWidth = (span.durationMs / safeTotal) * 100;
  const widthPct = Math.min(100 - leftPct, Math.max(3, rawWidth));
  return { leftPct, widthPct };
};

const computeSpanKindDistribution = (spans: readonly AgentRunSpan[]) => {
  const totals: Record<AgentRunSpanKind, number> = {
    thinking: 0,
    tool_call: 0,
    sub_agent: 0,
    failure: 0,
  };
  let sum = 0;
  for (const span of spans) {
    totals[span.kind] += Math.max(0, span.durationMs);
    sum += Math.max(0, span.durationMs);
  }
  const safeSum = Math.max(1, sum);
  let cursor = 0;
  return RUN_DETAIL_SPAN_KINDS.map((kind) => {
    const width = (totals[kind] / safeSum) * 100;
    const segment = { kind, x: cursor, width, durationMs: totals[kind] };
    cursor += width;
    return segment;
  });
};

const useRunDetailControlledState = <T,>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

const stripAgentRunDetailProps = (
  props: AgentRunDetailScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    kindFilter: _kf,
    defaultKindFilter: _dkf,
    onKindFilterChange: _okfc,
    selectedSpanId: _ssi,
    defaultSelectedSpanId: _dssi,
    onSelectSpan: _oss,
    onRetrySpan: _ors,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface RunDetailSummaryBandProps {
  regionLabel: string;
  runId: string;
  title: string;
  subtitle?: string;
  agentName?: string;
  modelName?: string;
  startedAtLabel?: string;
  summary: AgentRunDetailSummary;
  spans: readonly AgentRunSpan[];
  kindFilter: AgentRunSpanFilter;
  kindCounts: Readonly<Record<AgentRunSpanFilter, number>>;
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
  onKindFilterChange: (filter: AgentRunSpanFilter) => void;
}

const RunDetailMetricCard = ({
  icon,
  label,
  value,
  hint,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  hint?: string;
}) => (
  <div className="box-border flex flex-col gap-1 rounded-xl border border-border bg-background px-3 py-2">
    <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
      {icon}
      <span>{label}</span>
    </div>
    <div className="font-mono text-sm font-semibold text-foreground tabular-nums">{value}</div>
    {hint && <div className="text-[11px] text-muted-foreground">{hint}</div>}
  </div>
);

const RunDetailMetricsGrid = ({
  summary,
  labels,
  formatValue,
}: {
  summary: AgentRunDetailSummary;
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
}) => {
  const tokensHint =
    summary.inputTokens !== undefined && summary.outputTokens !== undefined
      ? labels.tokensBreakdown(
          formatRunDetailNumber(summary.inputTokens, formatValue),
          formatRunDetailNumber(summary.outputTokens, formatValue),
        )
      : undefined;

  return (
    <div className="grid grid-cols-2 gap-2.5 @[720px]:grid-cols-4">
      <RunDetailMetricCard
        icon={<Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />}
        label={labels.totalDurationLabel}
        value={formatRunDetailDuration(summary.totalDurationMs, formatValue)}
      />
      <RunDetailMetricCard
        icon={<Coins className="size-3.5 text-muted-foreground" aria-hidden="true" />}
        label={labels.totalCostLabel}
        value={formatRunDetailCost(summary.totalCostUsd)}
      />
      <RunDetailMetricCard
        icon={<Cpu className="size-3.5 text-muted-foreground" aria-hidden="true" />}
        label={labels.totalTokensLabel}
        value={formatRunDetailNumber(summary.totalTokens, formatValue)}
        hint={tokensHint}
      />
      <RunDetailMetricCard
        icon={<Layers className="size-3.5 text-muted-foreground" aria-hidden="true" />}
        label={labels.runStatusLabel}
        value={
          <span className={agentRunDetailStatusBadgeVariants({ status: summary.status })}>
            {getRunDetailStatusLabel(summary.status, labels)}
          </span>
        }
      />
    </div>
  );
};

const RunDetailDistributionSvg = ({
  spans,
  ariaLabel,
}: {
  spans: readonly AgentRunSpan[];
  ariaLabel: string;
}) => {
  const segments = computeSpanKindDistribution(spans);
  return (
    <figure aria-label={ariaLabel} className="m-0">
      <svg
        aria-hidden="true"
        viewBox="0 0 100 6"
        preserveAspectRatio="none"
        className="block h-1.5 w-full overflow-hidden rounded-full bg-muted"
      >
        {segments.map((seg) =>
          seg.width > 0 ? (
            <rect
              key={seg.kind}
              x={seg.x}
              y={0}
              width={seg.width}
              height={6}
              fill={getRunDetailKindCssVar(seg.kind)}
            />
          ) : null,
        )}
      </svg>
    </figure>
  );
};

const RunDetailKindFilterBar = ({
  kindFilter,
  kindCounts,
  labels,
  formatValue,
  onKindFilterChange,
}: {
  kindFilter: AgentRunSpanFilter;
  kindCounts: Readonly<Record<AgentRunSpanFilter, number>>;
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
  onKindFilterChange: (filter: AgentRunSpanFilter) => void;
}) => {
  const options: readonly AgentRunSpanFilter[] = ["all", ...RUN_DETAIL_SPAN_KINDS];
  return (
    <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
      <legend className="sr-only">{labels.filterLegend}</legend>
      {options.map((option) => {
        const label =
          option === "all" ? labels.filterAll : getRunDetailSpanKindLabel(option, labels);
        const active = kindFilter === option;
        return (
          <button
            key={option}
            type="button"
            data-slot="agent-run-detail-filter"
            data-filter={option}
            aria-pressed={active}
            onClick={() => onKindFilterChange(option)}
            className={agentRunSpanFilterChipVariants({ active })}
          >
            {option !== "all" && (
              <svg viewBox="0 0 8 8" className="size-2 shrink-0" aria-hidden="true">
                <circle cx={4} cy={4} r={4} fill={getRunDetailKindCssVar(option)} />
              </svg>
            )}
            <span>{label}</span>
            <span className="font-mono text-[10px] tabular-nums">
              {formatRunDetailNumber(kindCounts[option], formatValue)}
            </span>
          </button>
        );
      })}
    </fieldset>
  );
};

const RunDetailTitleRow = (
  props: Pick<
    RunDetailSummaryBandProps,
    "runId" | "title" | "subtitle" | "agentName" | "modelName" | "startedAtLabel" | "labels"
  >,
) => (
  <div className="flex flex-wrap items-start justify-between gap-2">
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
          {props.title || props.labels.defaultTitle}
        </h2>
        {props.runId && (
          <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
            {props.runId}
          </span>
        )}
      </div>
      {props.subtitle && (
        <p className="mt-0.5 mb-0 text-xs text-muted-foreground">{props.subtitle}</p>
      )}
    </div>
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      {props.agentName && (
        <span className="rounded-md bg-secondary px-2 py-0.5 font-medium text-foreground">
          {props.agentName}
        </span>
      )}
      {props.modelName && (
        <span className="rounded-md border border-border bg-background px-2 py-0.5 font-mono text-[11px] text-foreground">
          {props.modelName}
        </span>
      )}
      {props.startedAtLabel && (
        <span className="font-mono text-[11px]">{props.startedAtLabel}</span>
      )}
    </div>
  </div>
);

const RunDetailSummaryBand = (props: RunDetailSummaryBandProps) => (
  <header
    aria-label={props.regionLabel}
    data-slot="agent-run-detail-summary"
    className="flex shrink-0 flex-col gap-3 border-b border-border bg-card px-4 py-3.5"
  >
    <RunDetailTitleRow
      runId={props.runId}
      title={props.title}
      subtitle={props.subtitle}
      agentName={props.agentName}
      modelName={props.modelName}
      startedAtLabel={props.startedAtLabel}
      labels={props.labels}
    />
    <RunDetailMetricsGrid
      summary={props.summary}
      labels={props.labels}
      formatValue={props.formatValue}
    />
    <RunDetailDistributionSvg spans={props.spans} ariaLabel={props.labels.distributionChartLabel} />
    <RunDetailKindFilterBar
      kindFilter={props.kindFilter}
      kindCounts={props.kindCounts}
      labels={props.labels}
      formatValue={props.formatValue}
      onKindFilterChange={props.onKindFilterChange}
    />
  </header>
);
interface RunDetailWaterfallProps {
  regionLabel: string;
  spans: readonly AgentRunSpan[];
  totalMs: number;
  selectedSpanId: string;
  retriedSpanIds: readonly string[];
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
  onSelectSpan: (span: AgentRunSpan) => void;
}

const RunDetailSpanKindIcon = ({ kind }: { kind: AgentRunSpanKind }) => {
  if (kind === "thinking")
    return <Brain className="size-3.5 shrink-0 text-info" aria-hidden="true" />;
  if (kind === "tool_call")
    return <Wrench className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  if (kind === "sub_agent")
    return <Bot className="size-3.5 shrink-0 text-warning" aria-hidden="true" />;
  return <AlertTriangle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
};

const RunDetailAxisHeader = ({
  ticks,
  labels,
  formatValue,
}: {
  ticks: readonly { pct: number; ms: number }[];
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="sticky top-0 z-10 grid grid-cols-[minmax(168px,230px)_minmax(200px,1fr)_68px] items-center gap-3 border-b border-border bg-background px-4 py-2 text-[11px] font-semibold text-muted-foreground">
    <span>{labels.timelineHeaderSpan}</span>
    <div className="relative flex items-center justify-between">
      <span className="sr-only">{labels.timelineHeaderTrack}</span>
      {ticks.map((tick) => (
        <span key={tick.pct} className="font-mono text-[10px] font-medium tabular-nums">
          {formatRunDetailDuration(tick.ms, formatValue)}
        </span>
      ))}
    </div>
    <span className="text-right">{labels.timelineHeaderDuration}</span>
  </div>
);

const RunDetailSpanIdentity = ({
  span,
  retried,
  labels,
}: {
  span: AgentRunSpan;
  retried: boolean;
  labels: AgentRunDetailLabels;
}) => {
  const indentPx = Math.min(3, Math.max(0, span.depth ?? 0)) * 14;
  return (
    <span style={{ paddingLeft: `${indentPx}px` }} className="flex min-w-0 flex-col gap-0.5">
      <span className="flex min-w-0 items-center gap-1.5">
        <RunDetailSpanKindIcon kind={span.kind} />
        <span className="truncate text-xs font-semibold text-foreground">{span.name}</span>
      </span>
      <span className="flex flex-wrap items-center gap-1.5">
        <span className={agentRunSpanKindBadgeVariants({ kind: span.kind })}>
          {getRunDetailSpanKindLabel(span.kind, labels)}
        </span>
        {span.actorName && (
          <span className="truncate text-[10px] text-muted-foreground">{span.actorName}</span>
        )}
        {retried && (
          <span className="rounded-md bg-info/12 px-1.5 py-0.5 text-[10px] font-medium text-info">
            {labels.retriedSpanTag}
          </span>
        )}
      </span>
    </span>
  );
};

const RunDetailSpanTrack = ({
  span,
  totalMs,
  ticks,
  selected,
  formatValue,
}: {
  span: AgentRunSpan;
  totalMs: number;
  ticks: readonly { pct: number; ms: number }[];
  selected: boolean;
  formatValue?: (value: number) => string;
}) => {
  const bar = computeSpanBarGeometry(span, totalMs);
  return (
    <span className="relative block h-8 w-full rounded-lg bg-background">
      {ticks.map((tick) => (
        <span
          key={tick.pct}
          aria-hidden="true"
          style={{ left: `${tick.pct}%` }}
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-border"
        />
      ))}
      <span
        data-slot="agent-run-detail-span-bar"
        style={{ left: `${bar.leftPct}%`, width: `${bar.widthPct}%` }}
        className={agentRunSpanBarVariants({ kind: span.kind, selected })}
      >
        <span className="truncate font-mono text-[10px] font-semibold tabular-nums">
          {formatRunDetailDuration(span.durationMs, formatValue)}
        </span>
      </span>
    </span>
  );
};

const RunDetailSpanRow = ({
  span,
  totalMs,
  ticks,
  selected,
  retried,
  labels,
  formatValue,
  onSelect,
}: {
  span: AgentRunSpan;
  totalMs: number;
  ticks: readonly { pct: number; ms: number }[];
  selected: boolean;
  retried: boolean;
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}) => (
  <button
    type="button"
    data-slot="agent-run-detail-span-row"
    data-span-id={span.id}
    data-span-kind={span.kind}
    aria-pressed={selected}
    onClick={onSelect}
    className={agentRunSpanRowVariants({ selected })}
  >
    <RunDetailSpanIdentity span={span} retried={retried} labels={labels} />
    <RunDetailSpanTrack
      span={span}
      totalMs={totalMs}
      ticks={ticks}
      selected={selected}
      formatValue={formatValue}
    />
    <span className="text-right font-mono text-xs font-medium text-foreground tabular-nums">
      {formatRunDetailDuration(span.durationMs, formatValue)}
    </span>
  </button>
);

const RunDetailWaterfallPane = (props: RunDetailWaterfallProps) => {
  const ticks = computeRunDetailTicks(props.totalMs);
  return (
    <section
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-label={props.regionLabel}
      data-slot="agent-run-detail-waterfall"
      className={runDetailScrollAreaClass}
    >
      <RunDetailAxisHeader ticks={ticks} labels={props.labels} formatValue={props.formatValue} />
      {props.spans.length === 0 ? (
        <div className="flex min-h-[220px] items-center justify-center p-6 text-xs text-muted-foreground">
          {props.labels.emptySpansHint}
        </div>
      ) : (
        <div className="flex min-w-[480px] flex-col">
          {props.spans.map((span) => (
            <RunDetailSpanRow
              key={span.id}
              span={span}
              totalMs={props.totalMs}
              ticks={ticks}
              selected={span.id === props.selectedSpanId}
              retried={props.retriedSpanIds.includes(span.id)}
              labels={props.labels}
              formatValue={props.formatValue}
              onSelect={() => props.onSelectSpan(span)}
            />
          ))}
        </div>
      )}
    </section>
  );
};
interface RunDetailInspectorProps {
  regionLabel: string;
  span: AgentRunSpan | null;
  retried: boolean;
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
  onRetrySpan: (span: AgentRunSpan) => void;
}

const RunDetailPayloadBlock = ({ heading, content }: { heading: string; content: string }) => (
  <div className="flex flex-col gap-1.5">
    <h3 className="m-0 text-xs font-semibold text-foreground">{heading}</h3>
    <pre
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="m-0 max-h-44 overflow-auto rounded-xl border border-border bg-background p-3 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      {content}
    </pre>
  </div>
);

const RunDetailInspectorMeta = ({
  span,
  labels,
  formatValue,
}: {
  span: AgentRunSpan;
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="grid grid-cols-2 gap-2">
    <div className="rounded-lg border border-border bg-background px-2.5 py-2">
      <div className="text-[11px] text-muted-foreground">{labels.inspectorStartOffsetLabel}</div>
      <div className="font-mono text-xs font-semibold text-foreground tabular-nums">
        +{formatRunDetailDuration(span.startMs, formatValue)}
      </div>
    </div>
    <div className="rounded-lg border border-border bg-background px-2.5 py-2">
      <div className="text-[11px] text-muted-foreground">{labels.inspectorDurationLabel}</div>
      <div className="font-mono text-xs font-semibold text-foreground tabular-nums">
        {formatRunDetailDuration(span.durationMs, formatValue)}
      </div>
    </div>
    {span.tokens !== undefined && (
      <div className="rounded-lg border border-border bg-background px-2.5 py-2">
        <div className="text-[11px] text-muted-foreground">{labels.inspectorTokensLabel}</div>
        <div className="font-mono text-xs font-semibold text-foreground tabular-nums">
          {formatRunDetailNumber(span.tokens, formatValue)}
        </div>
      </div>
    )}
    {span.costUsd !== undefined && (
      <div className="rounded-lg border border-border bg-background px-2.5 py-2">
        <div className="text-[11px] text-muted-foreground">{labels.inspectorCostLabel}</div>
        <div className="font-mono text-xs font-semibold text-foreground tabular-nums">
          {formatRunDetailCost(span.costUsd)}
        </div>
      </div>
    )}
  </div>
);

const RunDetailInspectorHeader = ({
  span,
  retried,
  labels,
  onRetrySpan,
}: {
  span: AgentRunSpan;
  retried: boolean;
  labels: AgentRunDetailLabels;
  onRetrySpan: (span: AgentRunSpan) => void;
}) => (
  <div className="flex shrink-0 items-start justify-between gap-2 border-b border-border px-4 py-3">
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-muted-foreground">
          {labels.inspectorHeading}
        </span>
        <span className={agentRunSpanKindBadgeVariants({ kind: span.kind })}>
          {getRunDetailSpanKindLabel(span.kind, labels)}
        </span>
      </div>
      <h2 className="m-0 mt-1 text-sm font-semibold text-foreground">{span.name}</h2>
      {span.actorName && (
        <p className="mt-0.5 mb-0 text-xs text-muted-foreground">{span.actorName}</p>
      )}
    </div>
    <button
      type="button"
      data-slot="agent-run-detail-retry-btn"
      onClick={() => onRetrySpan(span)}
      className={
        span.kind === "failure" ? runDetailPrimaryButtonClass : runDetailSecondaryButtonClass
      }
    >
      <RefreshCw className="size-3.5" aria-hidden="true" />
      {retried ? labels.retriedSpanTag : labels.retrySpanAction}
    </button>
  </div>
);

const RunDetailInspectorBody = ({
  span,
  labels,
  formatValue,
}: {
  span: AgentRunSpan;
  labels: AgentRunDetailLabels;
  formatValue?: (value: number) => string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={runDetailScrollAreaClass}
  >
    <div className="flex flex-col gap-3.5 p-4">
      <RunDetailInspectorMeta span={span} labels={labels} formatValue={formatValue} />
      {span.errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive bg-destructive/12 p-3 text-xs text-destructive"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <div className="font-semibold">{labels.inspectorErrorHeading}</div>
            <p className="mt-0.5 mb-0 leading-relaxed">{span.errorMessage}</p>
          </div>
        </div>
      )}
      <RunDetailPayloadBlock heading={labels.inspectorInputHeading} content={span.inputPayload} />
      <RunDetailPayloadBlock heading={labels.inspectorOutputHeading} content={span.outputPayload} />
    </div>
  </div>
);

const RunDetailInspectorPane = (props: RunDetailInspectorProps) => {
  const { span, labels } = props;
  if (!span) {
    return (
      <aside
        aria-label={props.regionLabel}
        data-slot="agent-run-detail-inspector"
        className="flex min-h-[200px] items-center justify-center border-t border-border bg-card p-6 text-xs text-muted-foreground @[920px]:border-t-0 @[920px]:border-l"
      >
        {labels.inspectorEmptyHint}
      </aside>
    );
  }

  return (
    <aside
      aria-label={props.regionLabel}
      data-slot="agent-run-detail-inspector"
      data-span-id={span.id}
      className="flex min-h-0 flex-col border-t border-border bg-card @[920px]:border-t-0 @[920px]:border-l"
    >
      <RunDetailInspectorHeader
        span={span}
        retried={props.retried}
        labels={labels}
        onRetrySpan={props.onRetrySpan}
      />
      <RunDetailInspectorBody span={span} labels={labels} formatValue={props.formatValue} />
    </aside>
  );
};
const EMPTY_RUN_DETAIL_DATA: AgentRunDetailData = {
  runId: "",
  title: "",
  summary: { totalDurationMs: 0, totalCostUsd: 0, totalTokens: 0, status: "succeeded" },
  spans: [],
};

const useAgentRunDetailState = <TSource,>(props: AgentRunDetailScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentRunDetailData, TSource>(props);
  const model = adapted ?? EMPTY_RUN_DETAIL_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_RUN_DETAIL_LABELS, ...props.labels }),
    [props.labels],
  );
  const [kindFilter, setKindFilter] = useRunDetailControlledState<AgentRunSpanFilter>(
    props.kindFilter,
    props.defaultKindFilter ?? "all",
    props.onKindFilterChange,
  );
  const [selectedSpanId, setSelectedSpanId] = useRunDetailControlledState<string>(
    props.selectedSpanId,
    props.defaultSelectedSpanId ?? model.spans[0]?.id ?? "",
  );
  const [retriedSpanIds, setRetriedSpanIds] = useState<readonly string[]>([]);

  const kindCounts = useMemo(() => countRunDetailSpanKinds(model.spans), [model.spans]);
  const visibleSpans = useMemo(
    () => filterRunDetailSpans(model.spans, kindFilter),
    [model.spans, kindFilter],
  );
  const totalMs = useMemo(
    () => computeRunDetailTotalMs(model.spans, model.summary.totalDurationMs),
    [model.spans, model.summary.totalDurationMs],
  );
  const selectedSpan =
    model.spans.find((item) => item.id === selectedSpanId) ?? visibleSpans[0] ?? null;

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentRunDetailEmpty(adapted)),
    kindFilter,
    setKindFilter,
    kindCounts,
    visibleSpans,
    totalMs,
    selectedSpan,
    retriedSpanIds,
    setRetriedSpanIds,
    setSelectedSpanId,
  };
};

type RunDetailState = ReturnType<typeof useAgentRunDetailState>;

const RunDetailSplitBody = ({
  uid,
  state,
  formatValue,
  onSelectSpan,
  onRetrySpan,
}: {
  uid: string;
  state: RunDetailState;
  formatValue?: (value: number) => string;
  onSelectSpan: (span: AgentRunSpan) => void;
  onRetrySpan: (span: AgentRunSpan) => void;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden @[920px]:grid-cols-[minmax(0,1fr)_380px]">
    <RunDetailWaterfallPane
      regionLabel={`${state.labels.waterfallRegionLabel} (${uid})`}
      spans={state.visibleSpans}
      totalMs={state.totalMs}
      selectedSpanId={state.selectedSpan?.id ?? ""}
      retriedSpanIds={state.retriedSpanIds}
      labels={state.labels}
      formatValue={formatValue}
      onSelectSpan={onSelectSpan}
    />
    <RunDetailInspectorPane
      regionLabel={`${state.labels.inspectorRegionLabel} (${uid})`}
      span={state.selectedSpan}
      retried={state.selectedSpan ? state.retriedSpanIds.includes(state.selectedSpan.id) : false}
      labels={state.labels}
      formatValue={formatValue}
      onRetrySpan={onRetrySpan}
    />
  </div>
);

const RunDetailWorkspace = ({
  uid,
  state,
  formatValue,
  onSelectSpan,
  onRetrySpan,
}: {
  uid: string;
  state: RunDetailState;
  formatValue?: (value: number) => string;
  onSelectSpan?: (span: AgentRunSpan) => void;
  onRetrySpan?: (span: AgentRunSpan) => void;
}) => {
  const handleSelectSpan = (span: AgentRunSpan) => {
    state.setSelectedSpanId(span.id);
    onSelectSpan?.(span);
  };
  const handleRetrySpan = (span: AgentRunSpan) => {
    state.setRetriedSpanIds((prev) => (prev.includes(span.id) ? prev : [...prev, span.id]));
    onRetrySpan?.(span);
  };

  return (
    <>
      <RunDetailSummaryBand
        regionLabel={`${state.labels.summaryRegionLabel} (${uid})`}
        runId={state.model.runId}
        title={state.model.title}
        subtitle={state.model.subtitle}
        agentName={state.model.agentName}
        modelName={state.model.modelName}
        startedAtLabel={state.model.startedAtLabel}
        summary={state.model.summary}
        spans={state.model.spans}
        kindFilter={state.kindFilter}
        kindCounts={state.kindCounts}
        labels={state.labels}
        formatValue={formatValue}
        onKindFilterChange={state.setKindFilter}
      />
      <RunDetailSplitBody
        uid={uid}
        state={state}
        formatValue={formatValue}
        onSelectSpan={handleSelectSpan}
        onRetrySpan={handleRetrySpan}
      />
    </>
  );
};

const wrapRunDetailShell = <TSource,>(
  props: AgentRunDetailScreenProps<TSource>,
  domProps: Record<string, unknown>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const AgentRunDetailScreen = <TSource = AgentRunDetailData,>(
  props: AgentRunDetailScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentRunDetailState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentRunDetailProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-run-detail-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentRunDetailRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-full flex-1 flex-col"
      >
        <RunDetailWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onSelectSpan={props.onSelectSpan}
          onRetrySpan={props.onRetrySpan}
        />
      </DataState>
    </div>
  );

  return wrapRunDetailShell(props, domProps, screenNode);
};
