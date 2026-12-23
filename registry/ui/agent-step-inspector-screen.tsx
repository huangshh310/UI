// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentStepInspectorScreen：智能体单步深度检查器页。
 * 顶部展示步骤名、模型、耗时与成功率，下方三段式结构依次呈现输入数据、逐条处理详情
 * （含异常条目的「追问原因」交互展板与「单条重跑修复」操作）及最终输出。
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
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle2,
  Clock,
  Cpu,
  HelpCircle,
  Layers,
  ListTree,
  RotateCw,
  Sparkles,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useId, useMemo, useState } from "react";

export const agentStepInspectorRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[760px] min-h-[620px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentStepStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        running: "bg-info/12 text-info",
        completed: "bg-success/12 text-success",
        partial_failed: "bg-warning/15 text-warning",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "completed" },
  },
);

export const agentStepItemStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        passed: "bg-success/12 text-success",
        failed: "bg-destructive/12 text-destructive",
        retried: "bg-info/12 text-info",
      },
    },
    defaultVariants: { status: "passed" },
  },
);

export const agentStepItemCardVariants = cva(
  "relative box-border flex w-full flex-col gap-1.5 border-0 border-b border-border/50 px-3.5 py-2.5 text-left transition-colors duration-(--ui-duration-fast) last:border-b-0 motion-reduce:transition-none",
  {
    variants: {
      status: {
        passed: "bg-card hover:bg-secondary/35",
        failed: "bg-card hover:bg-destructive/[0.04]",
        retried: "bg-card hover:bg-secondary/35",
      },
      selected: {
        false: "",
        true: "bg-signal/[0.04] hover:bg-signal/[0.06]",
      },
    },
    defaultVariants: { status: "passed", selected: false },
  },
);

export const agentStepFilterChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 px-2.5 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
        true: "bg-primary text-primary-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentStepSuccessRateVariants = cva(
  "font-mono text-[11.5px] font-semibold leading-none tabular-nums",
  {
    variants: {
      tone: {
        high: "text-success",
        medium: "text-warning",
        low: "text-destructive",
      },
    },
    defaultVariants: { tone: "high" },
  },
);

export const agentStepPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentStepSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentStepCodeBlockClass =
  "m-0 overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-secondary/45 p-2.5 font-mono text-[11px] leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]";

export const agentStepScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** 单步整体运行状态 */
export type AgentStepStatus = "running" | "completed" | "partial_failed" | "failed";

/** 逐条数据处理结果状态 */
export type AgentStepItemStatus = "passed" | "failed";

/** 逐条处理列表过滤条件 */
export type AgentStepItemFilter = "all" | "passed" | "failed";

/** 输入/输出结构化摘要键值项 */
export interface AgentStepFieldEntry {
  key: string;
  value: string;
}

/** 异常条目的「追问原因」诊断说明 */
export interface AgentStepWhyExplanation {
  summary: string;
  rootCause: string;
  evidence: readonly string[];
  suggestedFix: string;
}

/** 单步处理中的逐条数据转换记录 */
export interface AgentStepItem {
  id: string;
  label: string;
  status: AgentStepItemStatus;
  durationMs: number;
  inputPreview: string;
  transformedOutput: string;
  errorCode?: string;
  errorReason?: string;
  whyExplanation?: AgentStepWhyExplanation;
}

/** 输入数据或最终输出数据载荷 */
export interface AgentStepPayload {
  title: string;
  format: string;
  recordCount: number;
  tokens?: number;
  summaryFields: readonly AgentStepFieldEntry[];
  rawPreview: string;
}

/** AgentStepInspectorScreen 数据模型 */
export interface AgentStepInspectorData {
  runId?: string;
  stepId?: string;
  stepName: string;
  description?: string;
  model: string;
  status: AgentStepStatus;
  durationMs: number;
  successRate?: number;
  input: AgentStepPayload;
  items: readonly AgentStepItem[];
  output: AgentStepPayload;
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentStepInspectorLabels extends DataStateLabels {
  inputRegionLabel: string;
  itemsRegionLabel: string;
  outputRegionLabel: string;
  inputHeading: string;
  itemsHeading: string;
  outputHeading: string;
  modelMetricLabel: string;
  durationMetricLabel: string;
  successRateMetricLabel: string;
  recordsSummary: (passed: string, total: string) => string;
  durationLabel: (ms: string) => string;
  tokensLabel: (tokens: string) => string;
  recordCountLabel: (count: string) => string;
  statusRunning: string;
  statusCompleted: string;
  statusPartialFailed: string;
  statusFailed: string;
  itemPassed: string;
  itemFailed: string;
  itemRetried: string;
  filterLegend: string;
  filterAll: string;
  filterPassed: string;
  filterFailed: string;
  emptyItemsHint: string;
  inputSnippetLabel: string;
  transformedOutputLabel: string;
  errorReasonLabel: string;
  askWhyAction: string;
  hideWhyAction: string;
  rerunItemAction: string;
  rerunDoneLabel: string;
  whyPanelTitle: string;
  whyRootCauseLabel: string;
  whyEvidenceLabel: string;
  whySuggestedFixLabel: string;
  defaultWhySummary: string;
  defaultWhyFix: string;
  rawPreviewHeading: string;
}

export interface AgentStepInspectorScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控逐条处理过滤条件 */
  itemFilter?: AgentStepItemFilter;
  /** 非受控初始过滤条件 */
  defaultItemFilter?: AgentStepItemFilter;
  /** 切换过滤条件时触发 */
  onItemFilterChange?: (filter: AgentStepItemFilter) => void;
  /** 受控当前展开「追问原因」展板的条目 ID */
  activeWhyItemId?: string | null;
  /** 非受控初始展开「追问原因」展板的条目 ID */
  defaultActiveWhyItemId?: string | null;
  /** 展开或收起「追问原因」展板时触发 */
  onActiveWhyItemChange?: (itemId: string | null) => void;
  /** 点击异常条目「追问原因」按钮时触发 */
  onAskWhy?: (item: AgentStepItem) => void;
  /** 点击异常条目「单条重跑修复」按钮时触发 */
  onRerunItem?: (item: AgentStepItem) => void;
  /** 自定义数值与耗时格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentStepInspectorLabels>;
}

export type AgentStepInspectorScreenProps<TSource = AgentStepInspectorData> =
  AgentStepInspectorScreenBaseProps & DataSourceProps<AgentStepInspectorData, TSource>;
export const DEFAULT_AGENT_STEP_INSPECTOR_LABELS: AgentStepInspectorLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  inputRegionLabel: "步骤输入数据面板",
  itemsRegionLabel: "逐条处理详情面板",
  outputRegionLabel: "步骤最终输出面板",
  inputHeading: "输入数据",
  itemsHeading: "逐条处理详情",
  outputHeading: "最终输出",
  modelMetricLabel: "模型",
  durationMetricLabel: "耗时",
  successRateMetricLabel: "成功率",
  recordsSummary: (passed, total) => `${passed}/${total} 通过`,
  durationLabel: (ms) => `${ms} ms`,
  tokensLabel: (tokens) => `${tokens} tokens`,
  recordCountLabel: (count) => `${count} 条记录`,
  statusRunning: "执行中",
  statusCompleted: "已完成",
  statusPartialFailed: "部分异常",
  statusFailed: "执行失败",
  itemPassed: "通过",
  itemFailed: "异常",
  itemRetried: "已重跑修复",
  filterLegend: "按处理结果筛选条目",
  filterAll: "全部",
  filterPassed: "通过",
  filterFailed: "异常",
  emptyItemsHint: "当前筛选条件下暂无处理记录",
  inputSnippetLabel: "输入片段",
  transformedOutputLabel: "转换结果",
  errorReasonLabel: "失败原因",
  askWhyAction: "追问原因",
  hideWhyAction: "收起原因",
  rerunItemAction: "单条重跑修复",
  rerunDoneLabel: "已重跑",
  whyPanelTitle: "异常原因分析",
  whyRootCauseLabel: "根因定位",
  whyEvidenceLabel: "诊断证据",
  whySuggestedFixLabel: "建议修复动作",
  defaultWhySummary: "系统已针对该条目的输入结构与模型输出进行一致性诊断。",
  defaultWhyFix: "建议校对输入缺失字段后执行单条重跑验证。",
  rawPreviewHeading: "数据快照",
};

const formatStepNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const isAgentStepInspectorDataEmpty = (data?: AgentStepInspectorData): boolean => {
  if (!data) return true;
  return data.stepName.trim().length === 0 && data.items.length === 0;
};

const getStepStatusLabel = (status: AgentStepStatus, labels: AgentStepInspectorLabels): string => {
  const map: Record<AgentStepStatus, string> = {
    running: labels.statusRunning,
    completed: labels.statusCompleted,
    partial_failed: labels.statusPartialFailed,
    failed: labels.statusFailed,
  };
  return map[status];
};

const computeStepMetrics = (
  items: readonly AgentStepItem[],
  explicitRate?: number,
  retriedIds?: ReadonlySet<string>,
) => {
  let passedCount = 0;
  let failedCount = 0;
  for (const item of items) {
    if (item.status === "passed" || retriedIds?.has(item.id)) {
      passedCount += 1;
    } else {
      failedCount += 1;
    }
  }
  const totalCount = items.length;
  const computedRate = totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0;
  const successRate =
    retriedIds && retriedIds.size > 0
      ? computedRate
      : explicitRate !== undefined
        ? Math.min(100, Math.max(0, Math.round(explicitRate)))
        : computedRate;
  return { passedCount, failedCount, totalCount, successRate };
};

const resolveSuccessRateTone = (rate: number): "high" | "medium" | "low" => {
  if (rate >= 90) return "high";
  if (rate >= 65) return "medium";
  return "low";
};

const filterStepItems = (
  items: readonly AgentStepItem[],
  filter: AgentStepItemFilter,
  retriedIds: ReadonlySet<string>,
): readonly AgentStepItem[] => {
  if (filter === "all") return items;
  return items.filter((item) => {
    const isPassed = item.status === "passed" || retriedIds.has(item.id);
    return filter === "passed" ? isPassed : !isPassed;
  });
};

const useStepControlledState = <T,>(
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

const stripAgentStepInspectorProps = (
  props: AgentStepInspectorScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    itemFilter: _if,
    defaultItemFilter: _dif,
    onItemFilterChange: _oifc,
    activeWhyItemId: _awi,
    defaultActiveWhyItemId: _dawi,
    onActiveWhyItemChange: _oawic,
    onAskWhy: _oaw,
    onRerunItem: _ori,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface StepHeaderBarProps {
  runId?: string;
  stepId?: string;
  stepName: string;
  description?: string;
  model: string;
  status: AgentStepStatus;
  durationMs: number;
  successRate: number;
  passedCount: number;
  totalCount: number;
  labels: AgentStepInspectorLabels;
  formatValue?: (value: number) => string;
}

const StepTitleSection = (
  props: Pick<
    StepHeaderBarProps,
    "runId" | "stepId" | "stepName" | "description" | "status" | "labels"
  >,
) => (
  <div className="flex min-w-0 flex-wrap items-center gap-2">
    <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <Layers className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 truncate text-[12.5px] font-semibold text-foreground">{props.stepName}</h2>
    </div>
    {props.stepId && (
      <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {props.stepId}
      </span>
    )}
    {props.runId && (
      <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {props.runId}
      </span>
    )}
    <span
      data-slot="agent-step-status-badge"
      className={agentStepStatusBadgeVariants({ status: props.status })}
    >
      {getStepStatusLabel(props.status, props.labels)}
    </span>
    {props.description && (
      <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[920px]:inline">
        {props.description}
      </p>
    )}
  </div>
);

const StepMetricsStrip = (
  props: Pick<
    StepHeaderBarProps,
    "model" | "durationMs" | "successRate" | "passedCount" | "totalCount" | "labels" | "formatValue"
  >,
) => (
  <dl data-slot="agent-step-meta-strip" className="m-0 flex flex-wrap items-center gap-1.5">
    <div className="inline-flex h-7 items-center gap-1.5 rounded-md bg-card px-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <Cpu className="size-3 text-muted-foreground" aria-hidden="true" />
      <dt className="text-[11px] text-muted-foreground">{props.labels.modelMetricLabel}</dt>
      <dd className="m-0 font-mono text-[11.5px] font-medium text-foreground">{props.model}</dd>
    </div>
    <div className="inline-flex h-7 items-center gap-1.5 rounded-md bg-card px-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <Clock className="size-3 text-muted-foreground" aria-hidden="true" />
      <dt className="text-[11px] text-muted-foreground">{props.labels.durationMetricLabel}</dt>
      <dd className="m-0 font-mono text-[11.5px] font-medium text-foreground tabular-nums">
        {props.labels.durationLabel(formatStepNumber(props.durationMs, props.formatValue))}
      </dd>
    </div>
    <div className="inline-flex h-7 items-center gap-1.5 rounded-md bg-card px-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <CheckCircle2 className="size-3 text-muted-foreground" aria-hidden="true" />
      <dt className="text-[11px] text-muted-foreground">{props.labels.successRateMetricLabel}</dt>
      <dd
        data-slot="agent-step-success-rate"
        className={`m-0 ${agentStepSuccessRateVariants({ tone: resolveSuccessRateTone(props.successRate) })}`}
      >
        {formatStepNumber(props.successRate, props.formatValue)}%
      </dd>
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
        (
        {props.labels.recordsSummary(
          formatStepNumber(props.passedCount, props.formatValue),
          formatStepNumber(props.totalCount, props.formatValue),
        )}
        )
      </span>
    </div>
  </dl>
);

const StepHeaderBar = (props: StepHeaderBarProps) => (
  <header
    data-slot="agent-step-header"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <StepTitleSection
      runId={props.runId}
      stepId={props.stepId}
      stepName={props.stepName}
      description={props.description}
      status={props.status}
      labels={props.labels}
    />
    <StepMetricsStrip
      model={props.model}
      durationMs={props.durationMs}
      successRate={props.successRate}
      passedCount={props.passedCount}
      totalCount={props.totalCount}
      labels={props.labels}
      formatValue={props.formatValue}
    />
  </header>
);
interface StepPayloadPaneProps {
  kind: "input" | "output";
  regionLabel: string;
  heading: string;
  payload: AgentStepPayload;
  labels: AgentStepInspectorLabels;
  formatValue?: (value: number) => string;
}

const StepPayloadHeader = ({
  kind,
  heading,
  payload,
  labels,
  formatValue,
}: Pick<StepPayloadPaneProps, "kind" | "heading" | "payload" | "labels" | "formatValue">) => (
  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
    <div className="flex min-w-0 items-center gap-1.5">
      {kind === "input" ? (
        <ArrowDownToLine className="size-3.5 shrink-0 text-info" aria-hidden="true" />
      ) : (
        <ArrowUpFromLine className="size-3.5 shrink-0 text-success" aria-hidden="true" />
      )}
      <h2 className="m-0 truncate text-xs font-semibold text-foreground">{heading}</h2>
      <span className="truncate text-[11px] text-muted-foreground">· {payload.title}</span>
    </div>
    <div className="flex shrink-0 items-center gap-1.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
      <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 text-foreground">
        {payload.format}
      </span>
      <span>{labels.recordCountLabel(formatStepNumber(payload.recordCount, formatValue))}</span>
      {payload.tokens !== undefined && (
        <span>· {labels.tokensLabel(formatStepNumber(payload.tokens, formatValue))}</span>
      )}
    </div>
  </div>
);

const StepPayloadSummaryFields = ({ payload }: Pick<StepPayloadPaneProps, "payload">) => {
  if (payload.summaryFields.length === 0) return null;
  return (
    <dl className="m-0 flex flex-col divide-y divide-border/50 border-t border-border/50">
      {payload.summaryFields.map((field) => (
        <div key={field.key} className="flex items-center justify-between gap-2 py-1.5 text-xs">
          <dt className="truncate text-muted-foreground">{field.key}</dt>
          <dd className="m-0 shrink-0 font-mono text-[11.5px] font-medium text-foreground tabular-nums">
            {field.value}
          </dd>
        </div>
      ))}
    </dl>
  );
};

const StepPayloadPane = (props: StepPayloadPaneProps) => (
  <section
    aria-label={props.regionLabel}
    data-slot={`agent-step-${props.kind}-pane`}
    className="flex flex-col border-b border-border/60 bg-card px-4 py-3.5 last:border-b-0"
  >
    <StepPayloadHeader
      kind={props.kind}
      heading={props.heading}
      payload={props.payload}
      labels={props.labels}
      formatValue={props.formatValue}
    />
    <StepPayloadSummaryFields payload={props.payload} />
    <div className="mt-2.5 flex flex-col gap-1.5">
      <p className="m-0 text-[11px] font-medium text-muted-foreground">
        {props.labels.rawPreviewHeading}
      </p>
      <pre className={agentStepCodeBlockClass}>{props.payload.rawPreview}</pre>
    </div>
  </section>
);
interface StepWhyPanelProps {
  item: AgentStepItem;
  labels: AgentStepInspectorLabels;
}

const StepWhyPanel = ({ item, labels }: StepWhyPanelProps) => {
  const explanation = item.whyExplanation;
  return (
    <div
      data-slot="agent-step-why-panel"
      data-item-id={item.id}
      className="flex flex-col divide-y divide-border/50 rounded-xl bg-card text-xs shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <div className="flex flex-col gap-1.5 px-3 py-2.5">
        <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-warning">
          <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{labels.whyPanelTitle}</span>
        </div>
        <p className="m-0 leading-relaxed text-foreground">
          {explanation?.summary ?? labels.defaultWhySummary}
        </p>
      </div>
      <div className="flex flex-col gap-1 px-3 py-2.5">
        <p className="m-0 text-[11px] font-medium text-muted-foreground">
          {labels.whyRootCauseLabel}
        </p>
        <p className="m-0 text-xs text-foreground">
          {explanation?.rootCause ?? item.errorReason ?? labels.defaultWhySummary}
        </p>
      </div>
      {explanation && explanation.evidence.length > 0 && (
        <div className="flex flex-col gap-1.5 px-3 py-2.5">
          <p className="m-0 text-[11px] font-medium text-muted-foreground">
            {labels.whyEvidenceLabel}
          </p>
          <ul className="m-0 flex list-none flex-col gap-1 rounded-lg bg-secondary/45 p-2.5 font-mono text-[11px] leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
            {explanation.evidence.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="m-0 px-3 py-2 text-[11.5px] text-foreground">
        <span className="font-semibold text-info">{labels.whySuggestedFixLabel}：</span>
        {explanation?.suggestedFix ?? labels.defaultWhyFix}
      </p>
    </div>
  );
};

interface StepItemInspectorSectionProps {
  item: AgentStepItem;
  isRetried: boolean;
  isWhyOpen: boolean;
  labels: AgentStepInspectorLabels;
  formatValue?: (value: number) => string;
  onAskWhy: (item: AgentStepItem) => void;
  onRerunItem: (item: AgentStepItem) => void;
}

const StepItemFailureActions = ({
  item,
  isRetried,
  isWhyOpen,
  labels,
  onAskWhy,
  onRerunItem,
}: Pick<
  StepItemInspectorSectionProps,
  "item" | "isRetried" | "isWhyOpen" | "labels" | "onAskWhy" | "onRerunItem"
>) => (
  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
    <button
      type="button"
      aria-expanded={isWhyOpen}
      data-slot="agent-step-ask-why"
      onClick={() => onAskWhy(item)}
      className={agentStepSecondaryButtonClass}
    >
      <HelpCircle className="size-3.5" aria-hidden="true" />
      <span>{isWhyOpen ? labels.hideWhyAction : labels.askWhyAction}</span>
    </button>
    <button
      type="button"
      data-slot="agent-step-rerun-item"
      onClick={() => onRerunItem(item)}
      className={agentStepPrimaryButtonClass}
    >
      <RotateCw className="size-3.5" aria-hidden="true" />
      <span>{isRetried ? labels.rerunDoneLabel : labels.rerunItemAction}</span>
    </button>
  </div>
);

const resolveInspectorStatusText = (
  status: "passed" | "failed" | "retried",
  labels: AgentStepInspectorLabels,
): string => {
  if (status === "retried") return labels.itemRetried;
  return status === "passed" ? labels.itemPassed : labels.itemFailed;
};

const StepItemDetailHeader = (
  props: StepItemInspectorSectionProps & { effectiveStatus: "passed" | "failed" | "retried" },
) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="flex min-w-0 items-center gap-2">
      {props.effectiveStatus === "failed" ? (
        <AlertTriangle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />
      )}
      <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-foreground">
        {props.item.id}
      </span>
      <span className={agentStepItemStatusBadgeVariants({ status: props.effectiveStatus })}>
        {resolveInspectorStatusText(props.effectiveStatus, props.labels)}
      </span>
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {props.labels.durationLabel(formatStepNumber(props.item.durationMs, props.formatValue))}
      </span>
    </div>
    {props.item.status === "failed" && (
      <StepItemFailureActions
        item={props.item}
        isRetried={props.isRetried}
        isWhyOpen={props.isWhyOpen}
        labels={props.labels}
        onAskWhy={props.onAskWhy}
        onRerunItem={props.onRerunItem}
      />
    )}
  </div>
);

const StepItemTransformGrid = ({
  item,
  labels,
}: Pick<StepItemInspectorSectionProps, "item" | "labels">) => (
  <div className="grid grid-cols-1 gap-3 @[600px]:grid-cols-2">
    <div className="flex min-w-0 flex-col gap-1.5">
      <p className="m-0 text-[11px] font-medium text-muted-foreground">
        {labels.inputSnippetLabel}
      </p>
      <pre className={agentStepCodeBlockClass}>{item.inputPreview}</pre>
    </div>
    <div className="flex min-w-0 flex-col gap-1.5">
      <p className="m-0 text-[11px] font-medium text-muted-foreground">
        {labels.transformedOutputLabel}
      </p>
      <pre className={agentStepCodeBlockClass}>{item.transformedOutput}</pre>
    </div>
  </div>
);

const StepItemInspectorSection = (props: StepItemInspectorSectionProps) => {
  const effectiveStatus = props.isRetried ? "retried" : props.item.status;
  const showErrorControls = props.item.status === "failed";

  return (
    <div
      data-slot="agent-step-item-detail"
      data-item-id={props.item.id}
      data-status={effectiveStatus}
      className="flex flex-col gap-3 border-b border-border/60 bg-card px-4 py-3.5"
    >
      <StepItemDetailHeader {...props} effectiveStatus={effectiveStatus} />
      <StepItemTransformGrid item={props.item} labels={props.labels} />
      {showErrorControls && props.item.errorReason && (
        <div className="rounded-lg bg-destructive/10 px-3 py-2 text-xs ring-1 ring-inset ring-destructive/25">
          <span className="font-semibold text-destructive">
            {props.labels.errorReasonLabel}
            {props.item.errorCode ? ` (${props.item.errorCode})` : ""}：
          </span>
          <span className="text-foreground">{props.item.errorReason}</span>
        </div>
      )}
      {showErrorControls && props.isWhyOpen && (
        <StepWhyPanel item={props.item} labels={props.labels} />
      )}
    </div>
  );
};
interface StepItemRowProps {
  item: AgentStepItem;
  selected: boolean;
  isRetried: boolean;
  labels: AgentStepInspectorLabels;
  formatValue?: (value: number) => string;
  onSelectItem: (itemId: string) => void;
}

const resolveStepItemStatusText = (
  status: "passed" | "failed" | "retried",
  labels: AgentStepInspectorLabels,
): string => {
  if (status === "retried") return labels.itemRetried;
  return status === "passed" ? labels.itemPassed : labels.itemFailed;
};

const StepItemRow = (props: StepItemRowProps) => {
  const { item, selected, isRetried, labels, formatValue, onSelectItem } = props;
  const effectiveStatus = isRetried ? "retried" : item.status;
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-slot="agent-step-item-card"
      data-item-id={item.id}
      data-status={effectiveStatus}
      data-selected={selected ? "true" : "false"}
      onClick={() => onSelectItem(item.id)}
      className={`${agentStepItemCardVariants({ status: effectiveStatus, selected })} cursor-pointer appearance-none outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring`}
    >
      {selected && (
        <span
          aria-hidden="true"
          data-slot="agent-step-selected-indicator"
          className="pointer-events-none absolute inset-y-0 left-0 w-0.5 bg-signal"
        />
      )}
      <span className="flex w-full min-w-0 items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5">
          {effectiveStatus === "failed" ? (
            <AlertTriangle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />
          )}
          <span className="truncate text-xs font-medium text-foreground">{item.label}</span>
        </span>
        <span className={agentStepItemStatusBadgeVariants({ status: effectiveStatus })}>
          {resolveStepItemStatusText(effectiveStatus, labels)}
        </span>
      </span>
      <span className="flex w-full items-center justify-between gap-2 pl-5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        <span className="truncate">
          {item.id}
          {effectiveStatus === "failed" && item.errorCode ? ` · ${item.errorCode}` : ""}
        </span>
        <span className="shrink-0">
          {labels.durationLabel(formatStepNumber(item.durationMs, formatValue))}
        </span>
      </span>
    </button>
  );
};

interface StepItemsPaneProps {
  regionLabel: string;
  items: readonly AgentStepItem[];
  totalCount: number;
  passedCount: number;
  failedCount: number;
  filter: AgentStepItemFilter;
  selectedItemId: string | null;
  retriedIds: ReadonlySet<string>;
  labels: AgentStepInspectorLabels;
  formatValue?: (value: number) => string;
  onFilterChange: (filter: AgentStepItemFilter) => void;
  onSelectItem: (itemId: string) => void;
}

const StepItemsToolbar = (
  props: Pick<
    StepItemsPaneProps,
    | "totalCount"
    | "passedCount"
    | "failedCount"
    | "filter"
    | "labels"
    | "formatValue"
    | "onFilterChange"
  >,
) => (
  <div className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-3.5 py-1.5">
    <div className="flex items-center gap-1.5">
      <ListTree className="size-3.5 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 text-xs font-semibold text-foreground">{props.labels.itemsHeading}</h2>
    </div>
    <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
      <legend className="sr-only">{props.labels.filterLegend}</legend>
      <button
        type="button"
        aria-pressed={props.filter === "all"}
        onClick={() => props.onFilterChange("all")}
        className={agentStepFilterChipVariants({ active: props.filter === "all" })}
      >
        {props.labels.filterAll} ({formatStepNumber(props.totalCount, props.formatValue)})
      </button>
      <button
        type="button"
        aria-pressed={props.filter === "passed"}
        onClick={() => props.onFilterChange("passed")}
        className={agentStepFilterChipVariants({ active: props.filter === "passed" })}
      >
        {props.labels.filterPassed} ({formatStepNumber(props.passedCount, props.formatValue)})
      </button>
      <button
        type="button"
        aria-pressed={props.filter === "failed"}
        onClick={() => props.onFilterChange("failed")}
        className={agentStepFilterChipVariants({ active: props.filter === "failed" })}
      >
        {props.labels.filterFailed} ({formatStepNumber(props.failedCount, props.formatValue)})
      </button>
    </fieldset>
  </div>
);

const StepItemsPane = (props: StepItemsPaneProps) => (
  <section
    aria-label={props.regionLabel}
    data-slot="agent-step-items-pane"
    className="flex min-h-0 flex-col border-b border-border/60 bg-card @[760px]:w-[320px] @[760px]:shrink-0 @[760px]:border-r @[760px]:border-b-0 @[1024px]:w-[356px]"
  >
    <StepItemsToolbar
      totalCount={props.totalCount}
      passedCount={props.passedCount}
      failedCount={props.failedCount}
      filter={props.filter}
      labels={props.labels}
      formatValue={props.formatValue}
      onFilterChange={props.onFilterChange}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={`${agentStepScrollAreaClass} flex flex-col bg-card`}
    >
      {props.items.length === 0 ? (
        <p className="m-0 px-4 py-8 text-center text-xs text-muted-foreground">
          {props.labels.emptyItemsHint}
        </p>
      ) : (
        props.items.map((item) => (
          <StepItemRow
            key={item.id}
            item={item}
            selected={props.selectedItemId === item.id}
            isRetried={props.retriedIds.has(item.id)}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelectItem={props.onSelectItem}
          />
        ))
      )}
    </div>
  </section>
);
const EMPTY_STEP_DATA: AgentStepInspectorData = {
  stepName: "",
  model: "",
  status: "completed",
  durationMs: 0,
  input: { title: "", format: "JSON", recordCount: 0, summaryFields: [], rawPreview: "" },
  items: [],
  output: { title: "", format: "JSON", recordCount: 0, summaryFields: [], rawPreview: "" },
};

const resolveSelectedStepItem = (
  visibleItems: readonly AgentStepItem[],
  selectedItemId: string | null,
  activeWhyItemId: string | null,
): AgentStepItem | null => {
  if (visibleItems.length === 0) return null;
  if (activeWhyItemId) {
    const whyItem = visibleItems.find((item) => item.id === activeWhyItemId);
    if (whyItem) return whyItem;
  }
  if (selectedItemId) {
    const matched = visibleItems.find((item) => item.id === selectedItemId);
    if (matched) return matched;
  }
  return visibleItems.find((item) => item.status === "failed") ?? visibleItems[0] ?? null;
};

const useStepInspectorState = <TSource,>(props: AgentStepInspectorScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentStepInspectorData, TSource>(props);
  const model = adapted ?? EMPTY_STEP_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_STEP_INSPECTOR_LABELS, ...props.labels }),
    [props.labels],
  );
  const [itemFilter, setItemFilter] = useStepControlledState<AgentStepItemFilter>(
    props.itemFilter,
    props.defaultItemFilter ?? "all",
    props.onItemFilterChange,
  );
  const [activeWhyItemId, setActiveWhyItemId] = useStepControlledState<string | null>(
    props.activeWhyItemId,
    props.defaultActiveWhyItemId ?? null,
    props.onActiveWhyItemChange,
  );
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [retriedIds, setRetriedIds] = useState<ReadonlySet<string>>(() => new Set());
  const metrics = useMemo(
    () => computeStepMetrics(model.items, model.successRate, retriedIds),
    [model.items, model.successRate, retriedIds],
  );
  const visibleItems = useMemo(
    () => filterStepItems(model.items, itemFilter, retriedIds),
    [model.items, itemFilter, retriedIds],
  );
  const selectedItem = resolveSelectedStepItem(visibleItems, selectedItemId, activeWhyItemId);

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentStepInspectorDataEmpty(adapted)),
    itemFilter,
    setItemFilter,
    activeWhyItemId,
    setActiveWhyItemId,
    selectedItem,
    setSelectedItemId,
    retriedIds,
    setRetriedIds,
    metrics,
    visibleItems,
  };
};

interface StepWorkspaceProps {
  uid: string;
  state: ReturnType<typeof useStepInspectorState>;
  formatValue?: (value: number) => string;
  onAskWhy?: (item: AgentStepItem) => void;
  onRerunItem?: (item: AgentStepItem) => void;
}

const StepRightInspectorPane = ({
  uid,
  state,
  formatValue,
  onAskWhy,
  onRerunItem,
}: {
  uid: string;
  state: ReturnType<typeof useStepInspectorState>;
  formatValue?: (value: number) => string;
  onAskWhy: (item: AgentStepItem) => void;
  onRerunItem: (item: AgentStepItem) => void;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    data-slot="agent-step-inspector-pane"
    className={`${agentStepScrollAreaClass} flex min-w-0 flex-col bg-card`}
  >
    {state.selectedItem && (
      <StepItemInspectorSection
        item={state.selectedItem}
        isRetried={state.retriedIds.has(state.selectedItem.id)}
        isWhyOpen={state.activeWhyItemId === state.selectedItem.id}
        labels={state.labels}
        formatValue={formatValue}
        onAskWhy={onAskWhy}
        onRerunItem={onRerunItem}
      />
    )}
    <StepPayloadPane
      kind="input"
      regionLabel={`${state.labels.inputRegionLabel} (${uid})`}
      heading={state.labels.inputHeading}
      payload={state.model.input}
      labels={state.labels}
      formatValue={formatValue}
    />
    <StepPayloadPane
      kind="output"
      regionLabel={`${state.labels.outputRegionLabel} (${uid})`}
      heading={state.labels.outputHeading}
      payload={state.model.output}
      labels={state.labels}
      formatValue={formatValue}
    />
  </div>
);

const StepInspectorBody = (props: StepWorkspaceProps) => {
  const { state, uid, formatValue } = props;
  const handleAskWhy = (item: AgentStepItem) => {
    const nextId = state.activeWhyItemId === item.id ? null : item.id;
    state.setActiveWhyItemId(nextId);
    if (nextId !== null) props.onAskWhy?.(item);
  };
  const handleRerun = (item: AgentStepItem) => {
    state.setRetriedIds((prev) => new Set(prev).add(item.id));
    props.onRerunItem?.(item);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-card @[760px]:flex-row">
      <StepItemsPane
        regionLabel={`${state.labels.itemsRegionLabel} (${uid})`}
        items={state.visibleItems}
        totalCount={state.metrics.totalCount}
        passedCount={state.metrics.passedCount}
        failedCount={state.metrics.failedCount}
        filter={state.itemFilter}
        selectedItemId={state.selectedItem?.id ?? null}
        retriedIds={state.retriedIds}
        labels={state.labels}
        formatValue={formatValue}
        onFilterChange={state.setItemFilter}
        onSelectItem={state.setSelectedItemId}
      />
      <StepRightInspectorPane
        uid={uid}
        state={state}
        formatValue={formatValue}
        onAskWhy={handleAskWhy}
        onRerunItem={handleRerun}
      />
    </div>
  );
};

const StepInspectorWorkspace = (props: StepWorkspaceProps) => (
  <>
    <StepHeaderBar
      runId={props.state.model.runId}
      stepId={props.state.model.stepId}
      stepName={props.state.model.stepName}
      description={props.state.model.description}
      model={props.state.model.model}
      status={props.state.model.status}
      durationMs={props.state.model.durationMs}
      successRate={props.state.metrics.successRate}
      passedCount={props.state.metrics.passedCount}
      totalCount={props.state.metrics.totalCount}
      labels={props.state.labels}
      formatValue={props.formatValue}
    />
    <StepInspectorBody {...props} />
  </>
);

const wrapStepInspectorShell = <TSource,>(
  props: AgentStepInspectorScreenProps<TSource>,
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

export const AgentStepInspectorScreen = <TSource = AgentStepInspectorData,>(
  props: AgentStepInspectorScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useStepInspectorState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentStepInspectorProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-step-inspector-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentStepInspectorRootVariants({ inShell }), !inShell && props.className)}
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
        className="flex min-h-0 flex-1 flex-col"
      >
        <StepInspectorWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onAskWhy={props.onAskWhy}
          onRerunItem={props.onRerunItem}
        />
      </DataState>
    </div>
  );

  return wrapStepInspectorShell(props, domProps, screenNode);
};
