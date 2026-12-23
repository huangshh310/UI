// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
import { Clock, Flame, Gauge, Minus, Pause, Play, Plus } from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useMemo, useState } from "react";

export const agentWorkloadRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "min-h-[680px] rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentWorkloadCellVariants = cva(
  "box-border flex h-8 w-full min-w-[44px] cursor-pointer appearance-none flex-col items-center justify-center rounded-md border-0 font-mono text-[11px] font-medium tabular-nums transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      level: {
        idle: "bg-secondary/50 text-muted-foreground hover:bg-secondary",
        low: "bg-success/10 text-success hover:bg-success/16",
        medium: "bg-info/12 text-info hover:bg-info/18",
        high: "bg-warning/14 text-warning hover:bg-warning/20",
        critical: "bg-destructive/12 text-destructive hover:bg-destructive/18",
      },
      current: {
        true: "shadow-[inset_0_0_0_1px_var(--ui-ring)]",
        false: "",
      },
      selected: {
        true: "ring-2 ring-ring ring-offset-1 ring-offset-card",
        false: "",
      },
    },
    defaultVariants: { level: "idle", current: false, selected: false },
  },
);

export const agentWorkloadStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        active: "bg-success/12 text-success",
        throttled: "bg-warning/14 text-warning",
        paused: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "active" },
  },
);

export const agentWorkloadQuotaFillVariants = cva(
  "h-full rounded-full transition-[width] duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      level: {
        normal: "bg-primary",
        high: "bg-warning",
        critical: "bg-destructive",
        paused: "bg-muted-foreground/60",
      },
    },
    defaultVariants: { level: "normal" },
  },
);

export const agentWorkloadLegendSwatchVariants = cva(
  "inline-block size-2.5 shrink-0 rounded-[3px]",
  {
    variants: {
      level: {
        idle: "bg-secondary",
        low: "bg-success/20",
        medium: "bg-info/25",
        high: "bg-warning/30",
        critical: "bg-destructive/25",
      },
    },
    defaultVariants: { level: "idle" },
  },
);

export const agentWorkloadHeaderClass =
  "box-border flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5";

export const agentWorkloadScrollClass =
  "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-card p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:px-5 @[640px]:py-4";

export const agentWorkloadCardClass =
  "box-border flex min-w-0 flex-col gap-3.5 rounded-xl bg-card p-4 shadow-[0_0_0_0.5px_var(--ui-border)]";

export const agentWorkloadIconBtnClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const agentWorkloadActionBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2.5 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
export type AgentWorkloadHeatLevel = "idle" | "low" | "medium" | "high" | "critical";
export type AgentWorkloadAgentStatus = "active" | "throttled" | "paused";
export type AgentWorkloadLimitAction = "increase" | "decrease" | "pause" | "resume";

export interface AgentWorkloadSummary {
  busiestHour: string;
  busiestUtilizationPercent?: number;
  maxWaitSeconds: number;
  liveUtilizationPercent: number;
  activeWorkers?: number;
  totalCapacity?: number;
}

export interface AgentWorkloadSlot {
  hour: string;
  utilizationPercent: number;
  runsCount: number;
  queuedCount?: number;
  avgWaitSeconds?: number;
  note?: string;
}

export interface AgentWorkloadAgent {
  id: string;
  name: string;
  role: string;
  model?: string;
  status: AgentWorkloadAgentStatus;
  currentConcurrency: number;
  quotaLimit: number;
  minLimit?: number;
  maxLimit?: number;
  slots: readonly AgentWorkloadSlot[];
}

export interface AgentWorkloadSlotSelection {
  agentId: string;
  agentName: string;
  hour: string;
  slot: AgentWorkloadSlot;
  isCurrentHour: boolean;
}

export interface AgentWorkloadLimitAdjustment {
  agentId: string;
  agentName: string;
  action: AgentWorkloadLimitAction;
  previousLimit: number;
  nextLimit: number;
  paused: boolean;
}

export interface AgentWorkloadScreenData {
  title?: string;
  subtitle?: string;
  hours: readonly string[];
  currentHour: string;
  summary: AgentWorkloadSummary;
  agents: readonly AgentWorkloadAgent[];
}

export interface AgentWorkloadScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  kpiSectionLabel: string;
  busiestHourLabel: string;
  maxWaitLabel: string;
  liveLoadLabel: string;
  peakRatioSuffix: (percent: string) => string;
  workersRatioSummary: (active: string, total: string) => string;
  heatmapHeading: string;
  heatmapSubtitle: string;
  agentColumnHeader: string;
  currentHourTag: string;
  legendLowLabel: string;
  legendHighLabel: string;
  slotDetailHeading: string;
  slotDetailEmptyHint: string;
  slotUtilizationLabel: string;
  slotRunsLabel: string;
  slotQueuedLabel: string;
  slotWaitLabel: string;
  slotAriaLabel: (agentName: string, hour: string, percent: string) => string;
  limitsHeading: string;
  limitsSubtitle: string;
  statusActive: string;
  statusThrottled: string;
  statusPaused: string;
  concurrencyUsageLabel: (active: string, limit: string) => string;
  decreaseLimitAriaLabel: (agentName: string) => string;
  increaseLimitAriaLabel: (agentName: string) => string;
  pauseAgentAction: string;
  resumeAgentAction: string;
}

export interface AgentWorkloadScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  selectedSlotKey?: string;
  defaultSelectedSlotKey?: string;
  onSelectSlot?: (selection: AgentWorkloadSlotSelection) => void;
  onAdjustLimit?: (adjustment: AgentWorkloadLimitAdjustment) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentWorkloadScreenLabels>;
}

export type AgentWorkloadScreenProps<TSource = AgentWorkloadScreenData> =
  AgentWorkloadScreenBaseProps & DataSourceProps<AgentWorkloadScreenData, TSource>;
interface AgentWorkloadOverride {
  quotaLimit: number;
  paused: boolean;
}

const DEFAULT_AGENT_WORKLOAD_LABELS: AgentWorkloadScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "多智能体逐小时负载监测",
  defaultSubtitle: "实时追踪各智能体逐小时配额占用热力、排队等待时长与并发上限调度状态。",
  kpiSectionLabel: "负载核心摘要指标",
  busiestHourLabel: "当前最繁忙时段",
  maxWaitLabel: "最长等待时长",
  liveLoadLabel: "当前实时总负载率",
  peakRatioSuffix: (percent) => `峰值占用 ${percent}%`,
  workersRatioSummary: (active, total) => `${active} / ${total} 并发槽位`,
  heatmapHeading: "逐小时活动热力矩阵",
  heatmapSubtitle: "单元格颜色反映运行配额占用率，高亮列为当前正在填充的小时窗口",
  agentColumnHeader: "智能体",
  currentHourTag: "填充中",
  legendLowLabel: "空闲",
  legendHighLabel: "过载",
  slotDetailHeading: "时段运行明细",
  slotDetailEmptyHint: "点击任意小时热力单元格查看该时段的运行与排队详情。",
  slotUtilizationLabel: "配额占用率",
  slotRunsLabel: "时段运行数",
  slotQueuedLabel: "排队任务",
  slotWaitLabel: "平均等待",
  slotAriaLabel: (agentName, hour, percent) => `${agentName} ${hour} 配额占用 ${percent}%`,
  limitsHeading: "实时并发与配额控制",
  limitsSubtitle: "动态调整单个智能体并发上限或临时暂停任务派发",
  statusActive: "运行中",
  statusThrottled: "接近上限",
  statusPaused: "已暂停",
  concurrencyUsageLabel: (active, limit) => `${active} / ${limit} 并发`,
  decreaseLimitAriaLabel: (agentName) => `降低「${agentName}」并发配额上限`,
  increaseLimitAriaLabel: (agentName) => `提高「${agentName}」并发配额上限`,
  pauseAgentAction: "暂停",
  resumeAgentAction: "恢复",
};

const isAgentWorkloadDataEmpty = (data?: AgentWorkloadScreenData): boolean => {
  if (!data) return true;
  return data.agents.length === 0 && data.hours.length === 0;
};

const makeWorkloadSlotKey = (agentId: string, hour: string): string => `${agentId}::${hour}`;

const resolveWorkloadHeatLevel = (utilizationPercent: number): AgentWorkloadHeatLevel => {
  if (utilizationPercent <= 0) return "idle";
  if (utilizationPercent < 40) return "low";
  if (utilizationPercent < 70) return "medium";
  if (utilizationPercent < 90) return "high";
  return "critical";
};

const resolveWorkloadQuotaFillLevel = (
  percent: number,
  paused: boolean,
): "normal" | "high" | "critical" | "paused" => {
  if (paused) return "paused";
  if (percent >= 90) return "critical";
  if (percent >= 70) return "high";
  return "normal";
};

const formatWorkloadNumber = (value: number, formatter?: (val: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(Math.round(value));

const formatWorkloadDuration = (seconds: number): string => {
  if (seconds >= 60) {
    const mins = Math.floor(seconds / 60);
    const rem = Math.round(seconds % 60);
    return rem > 0 ? `${mins}m ${rem}s` : `${mins}m`;
  }
  return `${seconds.toFixed(seconds % 1 === 0 ? 0 : 1)}s`;
};

const computeWorkloadPercent = (active: number, limit: number): number => {
  if (limit <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((active / limit) * 100)));
};

const resolveEffectiveWorkloadAgent = (
  agent: AgentWorkloadAgent,
  overrides: Readonly<Record<string, AgentWorkloadOverride>>,
): AgentWorkloadAgent => {
  if (!Object.hasOwn(overrides, agent.id)) return agent;
  const override = overrides[agent.id];
  if (!override) return agent;
  const nextActive = override.paused ? 0 : Math.min(agent.currentConcurrency, override.quotaLimit);
  const ratio = computeWorkloadPercent(nextActive, override.quotaLimit);
  const nextStatus: AgentWorkloadAgentStatus = override.paused
    ? "paused"
    : ratio >= 85
      ? "throttled"
      : "active";
  return {
    ...agent,
    currentConcurrency: nextActive,
    quotaLimit: override.quotaLimit,
    status: nextStatus,
  };
};

const computeLiveWorkloadSummary = (
  data: AgentWorkloadScreenData,
  effectiveAgents: readonly AgentWorkloadAgent[],
  hasOverrides: boolean,
) => {
  let activeWorkers = 0;
  let totalCapacity = 0;
  for (const agent of effectiveAgents) {
    if (agent.status !== "paused") {
      activeWorkers += agent.currentConcurrency;
      totalCapacity += agent.quotaLimit;
    }
  }
  const liveUtilizationPercent = hasOverrides
    ? computeWorkloadPercent(activeWorkers, totalCapacity)
    : data.summary.liveUtilizationPercent;

  return {
    busiestHour: data.summary.busiestHour,
    busiestUtilizationPercent: data.summary.busiestUtilizationPercent,
    maxWaitSeconds: data.summary.maxWaitSeconds,
    liveUtilizationPercent,
    activeWorkers: hasOverrides ? activeWorkers : (data.summary.activeWorkers ?? activeWorkers),
    totalCapacity: hasOverrides ? totalCapacity : (data.summary.totalCapacity ?? totalCapacity),
  };
};

const findWorkloadSlot = (agent: AgentWorkloadAgent, hour: string): AgentWorkloadSlot =>
  agent.slots.find((item) => item.hour === hour) ?? {
    hour,
    utilizationPercent: 0,
    runsCount: 0,
    queuedCount: 0,
    avgWaitSeconds: 0,
  };

const resolveWorkloadSelection = (
  agents: readonly AgentWorkloadAgent[],
  selectedSlotKey: string,
  currentHour: string,
): AgentWorkloadSlotSelection | null => {
  for (const agent of agents) {
    for (const slot of agent.slots) {
      if (makeWorkloadSlotKey(agent.id, slot.hour) === selectedSlotKey) {
        return {
          agentId: agent.id,
          agentName: agent.name,
          hour: slot.hour,
          slot,
          isCurrentHour: slot.hour === currentHour,
        };
      }
    }
  }
  return null;
};

const getWorkloadStatusLabel = (
  status: AgentWorkloadAgentStatus,
  labels: AgentWorkloadScreenLabels,
): string => {
  const map: Record<AgentWorkloadAgentStatus, string> = {
    active: labels.statusActive,
    throttled: labels.statusThrottled,
    paused: labels.statusPaused,
  };
  return map[status];
};

const useAgentWorkloadControlledState = <T,>(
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

const stripAgentWorkloadProps = (
  props: AgentWorkloadScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    selectedSlotKey: _ssk,
    defaultSelectedSlotKey: _dssk,
    onSelectSlot: _oss,
    onAdjustLimit: _oal,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
const AgentWorkloadSummaryCard = ({
  label,
  valueText,
  subText,
  icon,
}: {
  label: string;
  valueText: string;
  subText?: string;
  icon: ReactNode;
}) => (
  <article
    data-slot="agent-workload-kpi"
    className="box-border flex min-w-0 flex-col gap-1.5 rounded-xl bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
  >
    <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
      {icon}
      <span className="truncate">{label}</span>
    </div>
    <div className="flex items-baseline justify-between gap-2">
      <span className="font-mono text-lg font-semibold tracking-tight text-foreground tabular-nums">
        {valueText}
      </span>
      {subText && (
        <span className="truncate font-mono text-[11px] text-muted-foreground tabular-nums">
          {subText}
        </span>
      )}
    </div>
  </article>
);

interface AgentWorkloadSummaryGridProps {
  summary: AgentWorkloadSummary;
  labels: AgentWorkloadScreenLabels;
  formatValue?: (val: number) => string;
}

const AgentWorkloadSummaryGrid = ({
  summary,
  labels,
  formatValue,
}: AgentWorkloadSummaryGridProps) => {
  const peakText =
    summary.busiestUtilizationPercent !== undefined
      ? labels.peakRatioSuffix(String(Math.round(summary.busiestUtilizationPercent)))
      : undefined;
  const capacityText =
    summary.activeWorkers !== undefined && summary.totalCapacity !== undefined
      ? labels.workersRatioSummary(
          formatWorkloadNumber(summary.activeWorkers, formatValue),
          formatWorkloadNumber(summary.totalCapacity, formatValue),
        )
      : undefined;

  return (
    <section
      aria-label={labels.kpiSectionLabel}
      className="grid grid-cols-1 gap-3 @[620px]:grid-cols-3"
    >
      <AgentWorkloadSummaryCard
        label={labels.busiestHourLabel}
        valueText={summary.busiestHour || "-"}
        subText={peakText}
        icon={<Flame className="size-3.5 shrink-0 text-warning" aria-hidden="true" />}
      />
      <AgentWorkloadSummaryCard
        label={labels.maxWaitLabel}
        valueText={formatWorkloadDuration(summary.maxWaitSeconds)}
        icon={<Clock className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />}
      />
      <AgentWorkloadSummaryCard
        label={labels.liveLoadLabel}
        valueText={`${Math.round(summary.liveUtilizationPercent)}%`}
        subText={capacityText}
        icon={<Gauge className="size-3.5 shrink-0 text-info" aria-hidden="true" />}
      />
    </section>
  );
};

interface AgentWorkloadHeaderProps {
  title?: string;
  subtitle?: string;
  currentHour: string;
  labels: AgentWorkloadScreenLabels;
}

const AgentWorkloadHeader = (props: AgentWorkloadHeaderProps) => (
  <header data-slot="agent-workload-header" className={agentWorkloadHeaderClass}>
    <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
      <h2 className="m-0 truncate text-sm font-semibold text-foreground">
        {props.title ?? props.labels.defaultTitle}
      </h2>
      <p className="m-0 truncate text-xs text-muted-foreground">
        {props.subtitle ?? props.labels.defaultSubtitle}
      </p>
    </div>
    {props.currentHour && (
      <span className="inline-flex h-6 shrink-0 items-center gap-1.5 rounded-[5px] bg-primary px-2 font-mono text-[11px] font-medium text-primary-foreground tabular-nums">
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-primary-foreground motion-reduce:animate-none"
        />
        <span>
          {props.currentHour} · {props.labels.currentHourTag}
        </span>
      </span>
    )}
  </header>
);
const WORKLOAD_HEAT_LEVELS: readonly AgentWorkloadHeatLevel[] = [
  "idle",
  "low",
  "medium",
  "high",
  "critical",
];

const AgentWorkloadHeatLegend = ({ labels }: { labels: AgentWorkloadScreenLabels }) => (
  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
    <span>{labels.legendLowLabel}</span>
    {WORKLOAD_HEAT_LEVELS.map((level) => (
      <span
        key={level}
        aria-hidden="true"
        className={agentWorkloadLegendSwatchVariants({ level })}
      />
    ))}
    <span>{labels.legendHighLabel}</span>
  </div>
);

const AgentWorkloadMatrixHead = ({
  hours,
  currentHour,
  labels,
}: {
  hours: readonly string[];
  currentHour: string;
  labels: AgentWorkloadScreenLabels;
}) => (
  <thead>
    <tr className="border-b border-border/50 bg-card">
      <th
        scope="col"
        className="w-40 px-3 py-2 text-left text-[11px] font-medium text-muted-foreground"
      >
        {labels.agentColumnHeader}
      </th>
      {hours.map((hour) => {
        const isCurrent = hour === currentHour;
        return (
          <th
            key={hour}
            scope="col"
            data-current-hour={isCurrent ? "true" : undefined}
            className="px-1.5 py-2 text-center font-mono text-[11px] font-medium tabular-nums"
          >
            <span
              className={
                isCurrent
                  ? "inline-flex items-center justify-center rounded-[5px] bg-primary px-1.5 py-0.5 text-primary-foreground"
                  : "text-muted-foreground"
              }
            >
              {hour}
            </span>
          </th>
        );
      })}
    </tr>
  </thead>
);

interface AgentWorkloadMatrixSharedProps {
  agent: AgentWorkloadAgent;
  currentHour: string;
  selectedSlotKey: string;
  labels: AgentWorkloadScreenLabels;
  onSelectSlot: (selection: AgentWorkloadSlotSelection) => void;
}

const AgentWorkloadHeatCell = ({
  agent,
  hour,
  currentHour,
  selectedSlotKey,
  labels,
  onSelectSlot,
}: AgentWorkloadMatrixSharedProps & { hour: string }) => {
  const slot = findWorkloadSlot(agent, hour);
  const isCurrent = hour === currentHour;
  const isSelected = makeWorkloadSlotKey(agent.id, hour) === selectedSlotKey;
  const level = resolveWorkloadHeatLevel(slot.utilizationPercent);
  const percentText = String(Math.round(slot.utilizationPercent));

  return (
    <td className="p-1.5 align-middle">
      <button
        type="button"
        data-slot="agent-workload-cell"
        data-heat-level={level}
        data-current-hour={isCurrent ? "true" : undefined}
        data-selected={isSelected ? "true" : undefined}
        aria-pressed={isSelected}
        aria-label={labels.slotAriaLabel(agent.name, hour, percentText)}
        onClick={() =>
          onSelectSlot({
            agentId: agent.id,
            agentName: agent.name,
            hour,
            slot,
            isCurrentHour: isCurrent,
          })
        }
        className={agentWorkloadCellVariants({
          level,
          current: isCurrent,
          selected: isSelected,
        })}
      >
        <span>{percentText}%</span>
      </button>
    </td>
  );
};

const AgentWorkloadMatrixRow = ({
  agent,
  hours,
  currentHour,
  selectedSlotKey,
  labels,
  onSelectSlot,
}: AgentWorkloadMatrixSharedProps & { hours: readonly string[] }) => (
  <tr className="border-b border-border/50 last:border-b-0">
    <th
      scope="row"
      aria-label={agent.name}
      className="px-3 py-2 text-left align-middle font-normal"
    >
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-xs font-semibold text-foreground">{agent.name}</span>
        <span className="truncate text-[11px] text-muted-foreground">{agent.role}</span>
      </span>
    </th>
    {hours.map((hour) => (
      <AgentWorkloadHeatCell
        key={hour}
        agent={agent}
        hour={hour}
        currentHour={currentHour}
        selectedSlotKey={selectedSlotKey}
        labels={labels}
        onSelectSlot={onSelectSlot}
      />
    ))}
  </tr>
);

const AgentWorkloadSlotMetric = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-lg bg-secondary/45 px-2.5 py-2">
    <div className="text-[11px] text-muted-foreground">{label}</div>
    <div className="font-mono text-sm font-semibold text-foreground tabular-nums">{value}</div>
  </div>
);

const AgentWorkloadSlotDetailHeader = ({
  selection,
  labels,
}: {
  selection: AgentWorkloadSlotSelection;
  labels: AgentWorkloadScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs font-semibold text-foreground">{labels.slotDetailHeading}</span>
      <span className="rounded-[5px] bg-secondary px-2 py-0.5 font-mono text-[11px] font-medium text-foreground tabular-nums">
        {selection.agentName} · {selection.hour}
      </span>
      {selection.isCurrentHour && (
        <span className="rounded-[5px] bg-primary px-2 py-0.5 text-[10.5px] font-medium text-primary-foreground">
          {labels.currentHourTag}
        </span>
      )}
    </div>
    {selection.slot.note && (
      <span className="text-xs text-muted-foreground">{selection.slot.note}</span>
    )}
  </div>
);

const AgentWorkloadSlotDetailBar = (p: {
  selection: AgentWorkloadSlotSelection | null;
  labels: AgentWorkloadScreenLabels;
  formatValue?: (val: number) => string;
}) => {
  if (!p.selection) {
    return (
      <p className="m-0 rounded-lg bg-card px-3 py-2 text-xs text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {p.labels.slotDetailEmptyHint}
      </p>
    );
  }
  const { slot } = p.selection;
  return (
    <div
      data-slot="agent-workload-slot-detail"
      className="flex flex-col gap-2.5 rounded-lg bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <AgentWorkloadSlotDetailHeader selection={p.selection} labels={p.labels} />
      <div className="grid grid-cols-2 gap-2 @[520px]:grid-cols-4">
        <AgentWorkloadSlotMetric
          label={p.labels.slotUtilizationLabel}
          value={`${Math.round(slot.utilizationPercent)}%`}
        />
        <AgentWorkloadSlotMetric
          label={p.labels.slotRunsLabel}
          value={formatWorkloadNumber(slot.runsCount, p.formatValue)}
        />
        <AgentWorkloadSlotMetric
          label={p.labels.slotQueuedLabel}
          value={formatWorkloadNumber(slot.queuedCount ?? 0, p.formatValue)}
        />
        <AgentWorkloadSlotMetric
          label={p.labels.slotWaitLabel}
          value={formatWorkloadDuration(slot.avgWaitSeconds ?? 0)}
        />
      </div>
    </div>
  );
};

interface AgentWorkloadHeatmapProps {
  agents: readonly AgentWorkloadAgent[];
  hours: readonly string[];
  currentHour: string;
  selectedSlotKey: string;
  selectedSlot: AgentWorkloadSlotSelection | null;
  labels: AgentWorkloadScreenLabels;
  formatValue?: (val: number) => string;
  onSelectSlot: (selection: AgentWorkloadSlotSelection) => void;
}

const AgentWorkloadHeatmap = (props: AgentWorkloadHeatmapProps) => (
  <section data-slot="agent-workload-heatmap" className={agentWorkloadCardClass}>
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{props.labels.heatmapHeading}</h2>
        <p className="m-0 text-[11px] text-muted-foreground">{props.labels.heatmapSubtitle}</p>
      </div>
      <AgentWorkloadHeatLegend labels={props.labels} />
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="overflow-x-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <table className="w-full min-w-[620px] border-collapse">
        <AgentWorkloadMatrixHead
          hours={props.hours}
          currentHour={props.currentHour}
          labels={props.labels}
        />
        <tbody>
          {props.agents.map((agent) => (
            <AgentWorkloadMatrixRow
              key={agent.id}
              agent={agent}
              hours={props.hours}
              currentHour={props.currentHour}
              selectedSlotKey={props.selectedSlotKey}
              labels={props.labels}
              onSelectSlot={props.onSelectSlot}
            />
          ))}
        </tbody>
      </table>
    </div>
    <AgentWorkloadSlotDetailBar
      selection={props.selectedSlot}
      labels={props.labels}
      formatValue={props.formatValue}
    />
  </section>
);
const RESUME_PRIMARY_BTN_CLASS =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-primary px-2.5 text-[11px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

const AgentWorkloadQuotaBar = ({
  agent,
  percent,
  labels,
  formatValue,
}: {
  agent: AgentWorkloadAgent;
  percent: number;
  labels: AgentWorkloadScreenLabels;
  formatValue?: (val: number) => string;
}) => {
  const fillLevel = resolveWorkloadQuotaFillLevel(percent, agent.status === "paused");
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
        <span className="text-muted-foreground">
          {labels.concurrencyUsageLabel(
            formatWorkloadNumber(agent.currentConcurrency, formatValue),
            formatWorkloadNumber(agent.quotaLimit, formatValue),
          )}
        </span>
        <span className="font-semibold text-foreground">{percent}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary/80">
        <div
          className={agentWorkloadQuotaFillVariants({ level: fillLevel })}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

const AgentWorkloadQuotaControls = (p: {
  agent: AgentWorkloadAgent;
  labels: AgentWorkloadScreenLabels;
  formatValue?: (val: number) => string;
  onAdjust: (agent: AgentWorkloadAgent, action: AgentWorkloadLimitAction) => void;
}) => {
  const paused = p.agent.status === "paused";
  const minLimit = p.agent.minLimit ?? 1;
  const maxLimit = p.agent.maxLimit ?? 32;
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={p.agent.quotaLimit <= minLimit}
          aria-label={p.labels.decreaseLimitAriaLabel(p.agent.name)}
          onClick={() => p.onAdjust(p.agent, "decrease")}
          className={agentWorkloadIconBtnClass}
        >
          <Minus className="size-3.5" aria-hidden="true" />
        </button>
        <span className="min-w-[2.25rem] text-center font-mono text-xs font-semibold text-foreground tabular-nums">
          {formatWorkloadNumber(p.agent.quotaLimit, p.formatValue)}
        </span>
        <button
          type="button"
          disabled={p.agent.quotaLimit >= maxLimit}
          aria-label={p.labels.increaseLimitAriaLabel(p.agent.name)}
          onClick={() => p.onAdjust(p.agent, "increase")}
          className={agentWorkloadIconBtnClass}
        >
          <Plus className="size-3.5" aria-hidden="true" />
        </button>
      </div>
      <button
        type="button"
        onClick={() => p.onAdjust(p.agent, paused ? "resume" : "pause")}
        className={paused ? RESUME_PRIMARY_BTN_CLASS : agentWorkloadActionBtnClass}
      >
        {paused ? (
          <Play className="size-3" aria-hidden="true" />
        ) : (
          <Pause className="size-3" aria-hidden="true" />
        )}
        <span>{paused ? p.labels.resumeAgentAction : p.labels.pauseAgentAction}</span>
      </button>
    </div>
  );
};

const AgentWorkloadQuotaCard = ({
  agent,
  labels,
  formatValue,
  onAdjust,
}: {
  agent: AgentWorkloadAgent;
  labels: AgentWorkloadScreenLabels;
  formatValue?: (val: number) => string;
  onAdjust: (agent: AgentWorkloadAgent, action: AgentWorkloadLimitAction) => void;
}) => {
  const percent = computeWorkloadPercent(agent.currentConcurrency, agent.quotaLimit);
  return (
    <article
      data-slot="agent-workload-limit-card"
      data-agent-id={agent.id}
      data-status={agent.status}
      className="box-border flex flex-col gap-2.5 border-b border-border/50 py-3 first:pt-0 last:border-b-0 last:pb-0"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-xs font-semibold text-foreground">{agent.name}</span>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-[11px] text-muted-foreground">{agent.role}</span>
            {agent.model && (
              <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
                {agent.model}
              </span>
            )}
          </div>
        </div>
        <span className={agentWorkloadStatusBadgeVariants({ status: agent.status })}>
          {getWorkloadStatusLabel(agent.status, labels)}
        </span>
      </div>
      <AgentWorkloadQuotaBar
        agent={agent}
        percent={percent}
        labels={labels}
        formatValue={formatValue}
      />
      <AgentWorkloadQuotaControls
        agent={agent}
        labels={labels}
        formatValue={formatValue}
        onAdjust={onAdjust}
      />
    </article>
  );
};

interface AgentWorkloadLimitsPanelProps {
  agents: readonly AgentWorkloadAgent[];
  labels: AgentWorkloadScreenLabels;
  formatValue?: (val: number) => string;
  onAdjust: (agent: AgentWorkloadAgent, action: AgentWorkloadLimitAction) => void;
}

const AgentWorkloadLimitsPanel = (props: AgentWorkloadLimitsPanelProps) => (
  <section data-slot="agent-workload-limits" className={agentWorkloadCardClass}>
    <div className="flex flex-col gap-0.5 border-b border-border/50 pb-3">
      <h2 className="m-0 text-sm font-semibold text-foreground">{props.labels.limitsHeading}</h2>
      <p className="m-0 text-[11px] text-muted-foreground">{props.labels.limitsSubtitle}</p>
    </div>
    <div className="flex flex-col">
      {props.agents.map((agent) => (
        <AgentWorkloadQuotaCard
          key={agent.id}
          agent={agent}
          labels={props.labels}
          formatValue={props.formatValue}
          onAdjust={props.onAdjust}
        />
      ))}
    </div>
  </section>
);
const EMPTY_AGENT_WORKLOAD_DATA: AgentWorkloadScreenData = {
  hours: [],
  currentHour: "",
  summary: {
    busiestHour: "",
    maxWaitSeconds: 0,
    liveUtilizationPercent: 0,
  },
  agents: [],
};

const createEmptyOverrides = (): Record<string, AgentWorkloadOverride> =>
  Object.create(null) as Record<string, AgentWorkloadOverride>;

const computeNextOverride = (
  agent: AgentWorkloadAgent,
  action: AgentWorkloadLimitAction,
): { nextLimit: number; nextPaused: boolean } => {
  const minLimit = agent.minLimit ?? 1;
  const maxLimit = agent.maxLimit ?? 32;
  const paused = agent.status === "paused";
  if (action === "increase") {
    return { nextLimit: Math.min(maxLimit, agent.quotaLimit + 1), nextPaused: paused };
  }
  if (action === "decrease") {
    return { nextLimit: Math.max(minLimit, agent.quotaLimit - 1), nextPaused: paused };
  }
  return { nextLimit: agent.quotaLimit, nextPaused: action === "pause" };
};

const useAgentWorkloadOverrides = <TSource,>(
  props: AgentWorkloadScreenProps<TSource>,
  model: AgentWorkloadScreenData,
) => {
  const [overrides, setOverrides] =
    useState<Record<string, AgentWorkloadOverride>>(createEmptyOverrides);
  const effectiveAgents = useMemo(
    () => model.agents.map((agent) => resolveEffectiveWorkloadAgent(agent, overrides)),
    [model.agents, overrides],
  );
  const liveSummary = useMemo(
    () => computeLiveWorkloadSummary(model, effectiveAgents, Object.keys(overrides).length > 0),
    [effectiveAgents, model, overrides],
  );
  const handleAdjustLimit = useCallback(
    (agent: AgentWorkloadAgent, action: AgentWorkloadLimitAction) => {
      const { nextLimit, nextPaused } = computeNextOverride(agent, action);
      setOverrides((prev) => {
        const next = createEmptyOverrides();
        Object.assign(next, prev);
        next[agent.id] = { quotaLimit: nextLimit, paused: nextPaused };
        return next;
      });
      props.onAdjustLimit?.({
        agentId: agent.id,
        agentName: agent.name,
        action,
        previousLimit: agent.quotaLimit,
        nextLimit,
        paused: nextPaused,
      });
    },
    [props],
  );
  return { effectiveAgents, liveSummary, handleAdjustLimit };
};

const useAgentWorkloadState = <TSource,>(props: AgentWorkloadScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentWorkloadScreenData, TSource>(props);
  const model = useMemo<AgentWorkloadScreenData>(
    () => adapted ?? EMPTY_AGENT_WORKLOAD_DATA,
    [adapted],
  );
  const labels = useMemo<AgentWorkloadScreenLabels>(
    () => ({ ...DEFAULT_AGENT_WORKLOAD_LABELS, ...props.labels }),
    [props.labels],
  );
  const defaultKey =
    props.defaultSelectedSlotKey ??
    (model.agents[0] && model.currentHour
      ? makeWorkloadSlotKey(model.agents[0].id, model.currentHour)
      : "");
  const [selectedSlotKey, setSelectedSlotKey] = useAgentWorkloadControlledState<string>(
    props.selectedSlotKey,
    defaultKey,
  );
  const { effectiveAgents, liveSummary, handleAdjustLimit } = useAgentWorkloadOverrides(
    props,
    model,
  );
  const selectedSlot = useMemo(
    () => resolveWorkloadSelection(effectiveAgents, selectedSlotKey, model.currentHour),
    [effectiveAgents, model.currentHour, selectedSlotKey],
  );
  const handleSelectSlot = useCallback(
    (selection: AgentWorkloadSlotSelection) => {
      setSelectedSlotKey(makeWorkloadSlotKey(selection.agentId, selection.hour));
      props.onSelectSlot?.(selection);
    },
    [props, setSelectedSlotKey],
  );

  return {
    model,
    labels,
    effectiveAgents,
    liveSummary,
    selectedSlotKey,
    selectedSlot,
    handleSelectSlot,
    handleAdjustLimit,
    resolvedStatus: resolveDataStatus(props.status, isAgentWorkloadDataEmpty(adapted)),
  };
};

const AgentWorkloadBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useAgentWorkloadState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <AgentWorkloadHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      currentHour={state.model.currentHour}
      labels={state.labels}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={agentWorkloadScrollClass}
    >
      <AgentWorkloadSummaryGrid
        summary={state.liveSummary}
        labels={state.labels}
        formatValue={formatValue}
      />
      <div className="grid grid-cols-1 gap-4 @[1020px]:grid-cols-[minmax(0,1fr)_328px]">
        <AgentWorkloadHeatmap
          agents={state.effectiveAgents}
          hours={state.model.hours}
          currentHour={state.model.currentHour}
          selectedSlotKey={state.selectedSlotKey}
          selectedSlot={state.selectedSlot}
          labels={state.labels}
          formatValue={formatValue}
          onSelectSlot={state.handleSelectSlot}
        />
        <AgentWorkloadLimitsPanel
          agents={state.effectiveAgents}
          labels={state.labels}
          formatValue={formatValue}
          onAdjust={state.handleAdjustLimit}
        />
      </div>
    </div>
  </div>
);

export const AgentWorkloadScreen = <TSource = AgentWorkloadScreenData,>(
  props: AgentWorkloadScreenProps<TSource>,
) => {
  const state = useAgentWorkloadState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentWorkloadProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-workload-screen"
      className={cn(agentWorkloadRootVariants({ inShell }), !inShell && props.className)}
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
        <AgentWorkloadBody state={state} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
