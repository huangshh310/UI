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
import { Bot, CalendarClock, Clock, Play, Plus, Repeat, X } from "lucide-react";
import { type ComponentProps, type FormEvent, useCallback, useId, useMemo, useState } from "react";

export const agentSchedulesRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "min-h-[680px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentSchedulesStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        succeeded: "bg-success/12 text-success",
        running: "bg-info/12 text-info",
        failed: "bg-destructive/12 text-destructive",
        paused: "bg-secondary text-muted-foreground",
        idle: "bg-secondary/80 text-foreground",
      },
    },
    defaultVariants: { status: "idle" },
  },
);

export const agentSchedulesTimelineDotVariants = cva(
  "box-border flex cursor-pointer appearance-none items-center justify-center rounded-full border-2 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      status: {
        completed: "size-3 border-card bg-success",
        failed: "size-3 border-card bg-destructive",
        upcoming: "size-3 border-border bg-card hover:border-foreground/45",
      },
      selected: {
        true: "ring-1 ring-signal ring-offset-2 ring-offset-card",
        false: "",
      },
    },
    defaultVariants: { status: "upcoming", selected: false },
  },
);

export const agentSchedulesTimelinePillVariants = cva(
  "relative box-border inline-flex h-6 cursor-pointer appearance-none items-center gap-1.5 overflow-hidden rounded-[5px] border-0 bg-card px-2 text-[10.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "ring-1 ring-signal",
        false: "hover:bg-secondary/50",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentSchedulesFilterChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2.5 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-primary text-primary-foreground",
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentSchedulesRowVariants = cva(
  "box-border flex flex-col justify-between gap-2.5 border-0 border-b border-border/50 bg-card px-4 py-2.5 transition-colors duration-(--ui-duration-fast) last:border-b-0 @[760px]:flex-row @[760px]:items-center motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-signal/[0.04] ring-1 ring-inset ring-signal/35",
        false: "hover:bg-secondary/35",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentSchedulesSwitchTrackVariants = cva(
  "relative box-border inline-flex h-4.5 w-8 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "bg-primary",
        false: "bg-secondary shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentSchedulesSwitchThumbVariants = cva(
  "pointer-events-none block size-3.5 rounded-full bg-card shadow-xs transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "translate-x-3.5",
        false: "translate-x-0",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentSchedulesHeaderClass =
  "box-border flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5";

export const agentSchedulesScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentSchedulesCardClass = "box-border flex min-w-0 flex-col bg-card";

export const agentSchedulesPrimaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const agentSchedulesSecondaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const agentSchedulesInputClass =
  "box-border h-7 w-full rounded-lg border-0 bg-card px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:shadow-[0_0_0_1px_var(--ui-ring)]";

export const agentSchedulesDialogBackdropClass =
  "absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/20 p-4 backdrop-blur-[1px]";

export const agentSchedulesDialogClass =
  "relative m-0 box-border flex w-full max-w-md flex-col gap-3.5 rounded-2xl border-0 bg-card p-5 text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_12px_32px_rgba(0,0,0,0.08)]";
export type AgentScheduleLastStatus = "succeeded" | "running" | "failed" | "idle";
export type AgentScheduleTimelineRunStatus = "completed" | "running" | "upcoming" | "failed";
export type AgentScheduleStatusFilter = "all" | "enabled" | "paused";

export interface AgentScheduleTimelineRun {
  id: string;
  scheduleId: string;
  scheduleName: string;
  timeLabel: string;
  positionPercent: number;
  status: AgentScheduleTimelineRunStatus;
  progressPercent?: number;
  durationLabel?: string;
}

export interface AgentScheduleTimelineData {
  windowLabel?: string;
  currentTimeLabel: string;
  currentPositionPercent: number;
  hours: readonly string[];
  runs: readonly AgentScheduleTimelineRun[];
}

export interface AgentScheduleItem {
  id: string;
  name: string;
  description?: string;
  agentName: string;
  cadenceLabel: string;
  nextRunCountdown: string;
  lastRunAt?: string;
  lastStatus: AgentScheduleLastStatus;
  runningProgressPercent?: number;
  enabled: boolean;
}

export interface AgentScheduleDraft {
  name: string;
  cadenceLabel: string;
  agentName: string;
  description?: string;
}

export interface AgentSchedulesScreenData {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  timeline: AgentScheduleTimelineData;
  schedules: readonly AgentScheduleItem[];
}

export interface AgentSchedulesScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  enabledCountBadge: (enabled: string, total: string) => string;
  runningCountBadge: (count: string) => string;
  createScheduleAction: string;
  timelineHeading: string;
  timelineAriaLabel: string;
  nowMarkerPrefix: string;
  legendCompleted: string;
  legendRunning: string;
  legendUpcoming: string;
  legendFailed: string;
  timelineRunAriaLabel: (name: string, time: string, status: string) => string;
  listHeading: string;
  filterLegend: string;
  filterAll: string;
  filterEnabled: string;
  filterPaused: string;
  cadencePrefix: string;
  nextRunPrefix: string;
  pausedCountdownLabel: string;
  lastRunPrefix: string;
  agentPrefix: string;
  statusSucceeded: string;
  statusRunning: string;
  statusFailed: string;
  statusPaused: string;
  statusIdle: string;
  runNowAction: string;
  runningActionLabel: string;
  runNowAriaLabel: (name: string) => string;
  toggleScheduleAriaLabel: (name: string) => string;
  noMatchingSchedules: string;
  justTriggeredLabel: string;
  createdNextRunLabel: string;
  dialogTitle: string;
  dialogSubtitle: string;
  dialogNameLabel: string;
  dialogNamePlaceholder: string;
  dialogCadenceLabel: string;
  dialogCadencePlaceholder: string;
  dialogAgentLabel: string;
  dialogAgentPlaceholder: string;
  dialogDefaultAgent: string;
  dialogDescriptionLabel: string;
  dialogDescriptionPlaceholder: string;
  dialogCancel: string;
  dialogSubmit: string;
}

export interface AgentSchedulesScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  selectedScheduleId?: string | null;
  defaultSelectedScheduleId?: string | null;
  statusFilter?: AgentScheduleStatusFilter;
  defaultStatusFilter?: AgentScheduleStatusFilter;
  enabledMap?: Readonly<Record<string, boolean>>;
  onSelectSchedule?: (schedule: AgentScheduleItem | null) => void;
  onStatusFilterChange?: (filter: AgentScheduleStatusFilter) => void;
  onToggleSchedule?: (schedule: AgentScheduleItem, enabled: boolean) => void;
  onRunNow?: (schedule: AgentScheduleItem) => void;
  onCreateSchedule?: (draft: AgentScheduleDraft) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentSchedulesScreenLabels>;
}

export type AgentSchedulesScreenProps<TSource = AgentSchedulesScreenData> =
  AgentSchedulesScreenBaseProps & DataSourceProps<AgentSchedulesScreenData, TSource>;
const AGENT_SCHEDULE_STATUS_FILTERS: readonly AgentScheduleStatusFilter[] = [
  "all",
  "enabled",
  "paused",
];

const AGENT_SCHEDULE_CADENCE_PRESETS: readonly string[] = [
  "每小时",
  "每 30 分钟",
  "工作日 09:00",
  "每日 02:30",
  "每周一 10:00",
];

const DEFAULT_AGENT_SCHEDULES_LABELS: AgentSchedulesScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "定时周期智能体调度台",
  defaultSubtitle: "通过小时时间轴实时掌握当前执行进度，按周期管理自动化任务的启停与手动触发。",
  enabledCountBadge: (enabled, total) => `已启用 ${enabled} / ${total}`,
  runningCountBadge: (count) => `执行中 ${count} 项`,
  createScheduleAction: "新建定时任务",
  timelineHeading: "小时运行时间轴",
  timelineAriaLabel: "定时智能体小时运行时间轴",
  nowMarkerPrefix: "当前 ",
  legendCompleted: "已完成",
  legendRunning: "执行中",
  legendUpcoming: "待执行",
  legendFailed: "异常",
  timelineRunAriaLabel: (name, time, status) => `${name}，时间 ${time}，状态：${status}`,
  listHeading: "周期调度任务列表",
  filterLegend: "按任务启停状态筛选",
  filterAll: "全部任务",
  filterEnabled: "已启用",
  filterPaused: "已暂停",
  cadencePrefix: "频率：",
  nextRunPrefix: "下次执行：",
  pausedCountdownLabel: "已暂停",
  lastRunPrefix: "最近执行：",
  agentPrefix: "执行体：",
  statusSucceeded: "成功",
  statusRunning: "执行中",
  statusFailed: "失败",
  statusPaused: "已暂停",
  statusIdle: "待命",
  runNowAction: "立即触发",
  runningActionLabel: "执行中…",
  runNowAriaLabel: (name) => `立即触发任务：${name}`,
  toggleScheduleAriaLabel: (name) => `切换定时任务启停状态：${name}`,
  noMatchingSchedules: "当前筛选条件下暂无定时调度任务。",
  justTriggeredLabel: "刚刚手动触发",
  createdNextRunLabel: "即将排期",
  dialogTitle: "新建定时周期任务",
  dialogSubtitle: "定义执行周期与负责智能体，保存后将立即纳入调度时间轴。",
  dialogNameLabel: "任务名称",
  dialogNamePlaceholder: "例如：核心接口错误率晨间巡检",
  dialogCadenceLabel: "执行频率节奏",
  dialogCadencePlaceholder: "例如：工作日 09:00",
  dialogAgentLabel: "负责智能体",
  dialogAgentPlaceholder: "例如：值班巡检智能体",
  dialogDefaultAgent: "通用巡检智能体",
  dialogDescriptionLabel: "任务说明（可选）",
  dialogDescriptionPlaceholder: "说明扫描范围、输出渠道或告警阈值。",
  dialogCancel: "取消",
  dialogSubmit: "创建任务",
};

const isAgentSchedulesDataEmpty = (data?: AgentSchedulesScreenData): boolean => {
  if (!data) return true;
  return data.schedules.length === 0 && data.timeline.runs.length === 0;
};

const clampPercent = (value: number): number => Math.min(100, Math.max(0, Math.round(value)));

const formatAgentSchedulesNumber = (value: number, formatter?: (val: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(Math.round(value));

const resolveScheduleEnabled = (
  item: AgentScheduleItem,
  controlledMap?: Readonly<Record<string, boolean>>,
  localMap?: Readonly<Record<string, boolean>>,
): boolean => {
  if (controlledMap && Object.hasOwn(controlledMap, item.id)) {
    return Boolean(controlledMap[item.id]);
  }
  if (localMap && Object.hasOwn(localMap, item.id)) {
    return Boolean(localMap[item.id]);
  }
  return item.enabled;
};

const resolveScheduleDisplayStatus = (
  item: AgentScheduleItem,
  enabled: boolean,
  triggeredIds: readonly string[],
): AgentScheduleLastStatus | "paused" => {
  if (triggeredIds.includes(item.id) || item.lastStatus === "running") return "running";
  if (!enabled) return "paused";
  return item.lastStatus;
};

const getScheduleStatusLabel = (
  status: AgentScheduleLastStatus | "paused",
  labels: AgentSchedulesScreenLabels,
): string => {
  const map: Record<AgentScheduleLastStatus | "paused", string> = {
    succeeded: labels.statusSucceeded,
    running: labels.statusRunning,
    failed: labels.statusFailed,
    paused: labels.statusPaused,
    idle: labels.statusIdle,
  };
  return map[status];
};

const getTimelineRunStatusLabel = (
  status: AgentScheduleTimelineRunStatus,
  labels: AgentSchedulesScreenLabels,
): string => {
  const map: Record<AgentScheduleTimelineRunStatus, string> = {
    completed: labels.legendCompleted,
    running: labels.legendRunning,
    upcoming: labels.legendUpcoming,
    failed: labels.legendFailed,
  };
  return map[status];
};

const getScheduleFilterLabel = (
  filter: AgentScheduleStatusFilter,
  labels: AgentSchedulesScreenLabels,
): string => {
  const map: Record<AgentScheduleStatusFilter, string> = {
    all: labels.filterAll,
    enabled: labels.filterEnabled,
    paused: labels.filterPaused,
  };
  return map[filter];
};

const filterSchedulesByStatus = (
  schedules: readonly AgentScheduleItem[],
  statusFilter: AgentScheduleStatusFilter,
  controlledMap?: Readonly<Record<string, boolean>>,
  localMap?: Readonly<Record<string, boolean>>,
): readonly AgentScheduleItem[] =>
  schedules.filter((item) => {
    const enabled = resolveScheduleEnabled(item, controlledMap, localMap);
    if (statusFilter === "enabled") return enabled;
    if (statusFilter === "paused") return !enabled;
    return true;
  });

const createScheduleFromDraft = (
  draft: AgentScheduleDraft,
  seq: number,
  nextRunCountdown: string,
): AgentScheduleItem => ({
  id: `custom-schedule-${Date.now()}-${seq}`,
  name: draft.name,
  description: draft.description,
  agentName: draft.agentName,
  cadenceLabel: draft.cadenceLabel,
  nextRunCountdown,
  lastStatus: "idle",
  enabled: true,
});

const mergeScheduleTimelineRuns = (
  baseRuns: readonly AgentScheduleTimelineRun[],
  triggeredSchedules: readonly AgentScheduleItem[],
  currentTimeLabel: string,
  currentPositionPercent: number,
): readonly AgentScheduleTimelineRun[] => {
  const existingRunningIds = new Set(
    baseRuns.filter((run) => run.status === "running").map((run) => run.scheduleId),
  );
  const appended: AgentScheduleTimelineRun[] = triggeredSchedules
    .filter((item) => !existingRunningIds.has(item.id))
    .map((item) => ({
      id: `manual-run-${item.id}`,
      scheduleId: item.id,
      scheduleName: item.name,
      timeLabel: currentTimeLabel,
      positionPercent: currentPositionPercent,
      status: "running",
      progressPercent: 18,
    }));
  return [...baseRuns, ...appended];
};

const useAgentSchedulesControlledState = <T,>(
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

const stripAgentSchedulesProps = (
  props: AgentSchedulesScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    selectedScheduleId: _ss,
    defaultSelectedScheduleId: _dss,
    statusFilter: _sf,
    defaultStatusFilter: _dsf,
    enabledMap: _em,
    onSelectSchedule: _oss,
    onStatusFilterChange: _osfc,
    onToggleSchedule: _ots,
    onRunNow: _orn,
    onCreateSchedule: _ocs,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface AgentSchedulesHeaderProps {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  enabledCount: number;
  totalCount: number;
  runningCount: number;
  labels: AgentSchedulesScreenLabels;
  formatValue?: (val: number) => string;
  onOpenCreateDialog: () => void;
}

const AgentSchedulesHeader = (props: AgentSchedulesHeaderProps) => (
  <header data-slot="agent-schedules-header" className={agentSchedulesHeaderClass}>
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <CalendarClock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">
          {props.title ?? props.labels.defaultTitle}
        </h2>
      </div>
      {props.workspaceName && (
        <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
          {props.workspaceName}
        </span>
      )}
      <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[820px]:inline">
        {props.subtitle ?? props.labels.defaultSubtitle}
      </p>
    </div>
    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
      <span className="inline-flex h-7 items-center rounded-[5px] bg-secondary/75 px-2 font-mono text-[11px] font-medium text-foreground tabular-nums">
        {props.labels.enabledCountBadge(
          formatAgentSchedulesNumber(props.enabledCount, props.formatValue),
          formatAgentSchedulesNumber(props.totalCount, props.formatValue),
        )}
      </span>
      {props.runningCount > 0 && (
        <span className="inline-flex h-7 items-center rounded-[5px] bg-info/12 px-2 font-mono text-[11px] font-medium text-info tabular-nums">
          {props.labels.runningCountBadge(
            formatAgentSchedulesNumber(props.runningCount, props.formatValue),
          )}
        </span>
      )}
      <button
        type="button"
        onClick={props.onOpenCreateDialog}
        className={agentSchedulesPrimaryBtnClass}
      >
        <Plus className="size-3.5" aria-hidden="true" />
        <span>{props.labels.createScheduleAction}</span>
      </button>
    </div>
  </header>
);
const AgentScheduleTimelineLegend = ({ labels }: { labels: AgentSchedulesScreenLabels }) => (
  <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
    <span className="inline-flex items-center gap-1.5">
      <span className="size-2 rounded-full bg-success" aria-hidden="true" />
      <span>{labels.legendCompleted}</span>
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span
        className="h-2 w-3.5 rounded-[3px] bg-info/20 shadow-[0_0_0_0.5px_var(--ui-border)]"
        aria-hidden="true"
      />
      <span>{labels.legendRunning}</span>
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span className="size-2 rounded-full border border-border bg-card" aria-hidden="true" />
      <span>{labels.legendUpcoming}</span>
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span className="size-2 rounded-full bg-destructive" aria-hidden="true" />
      <span>{labels.legendFailed}</span>
    </span>
  </div>
);

const AgentScheduleRunningPill = ({
  run,
  selected,
  ariaLabel,
  formatValue,
  onSelectRun,
}: {
  run: AgentScheduleTimelineRun;
  selected: boolean;
  ariaLabel: string;
  formatValue?: (val: number) => string;
  onSelectRun: (scheduleId: string) => void;
}) => {
  const progress = clampPercent(run.progressPercent ?? 45);
  return (
    <button
      type="button"
      data-slot="agent-schedules-running-pill"
      data-schedule-id={run.scheduleId}
      aria-pressed={selected}
      aria-label={ariaLabel}
      onClick={() => onSelectRun(run.scheduleId)}
      className={agentSchedulesTimelinePillVariants({ selected })}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 bg-info/12"
        style={{ width: `${progress}%` }}
      />
      <span className="relative z-10 max-w-[116px] truncate text-foreground">
        {run.scheduleName}
      </span>
      <span className="relative z-10 font-mono text-[10px] font-semibold text-info tabular-nums">
        {formatAgentSchedulesNumber(progress, formatValue)}%
      </span>
    </button>
  );
};

const AgentScheduleTimelineNode = ({
  run,
  selected,
  labels,
  formatValue,
  onSelectRun,
}: {
  run: AgentScheduleTimelineRun;
  selected: boolean;
  labels: AgentSchedulesScreenLabels;
  formatValue?: (val: number) => string;
  onSelectRun: (scheduleId: string) => void;
}) => {
  const leftPercent = clampPercent(run.positionPercent);
  const statusLabel = getTimelineRunStatusLabel(run.status, labels);
  const ariaLabel = labels.timelineRunAriaLabel(run.scheduleName, run.timeLabel, statusLabel);

  return (
    <div
      className="absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${leftPercent}%` }}
    >
      {run.status === "running" ? (
        <AgentScheduleRunningPill
          run={run}
          selected={selected}
          ariaLabel={ariaLabel}
          formatValue={formatValue}
          onSelectRun={onSelectRun}
        />
      ) : (
        <button
          type="button"
          data-slot="agent-schedules-timeline-dot"
          data-schedule-id={run.scheduleId}
          aria-pressed={selected}
          aria-label={ariaLabel}
          title={`${run.scheduleName} · ${run.timeLabel}`}
          onClick={() => onSelectRun(run.scheduleId)}
          className={agentSchedulesTimelineDotVariants({ status: run.status, selected })}
        />
      )}
    </div>
  );
};

const AgentScheduleNowMarker = ({
  nowPercent,
  currentTimeLabel,
  nowMarkerPrefix,
}: {
  nowPercent: number;
  currentTimeLabel: string;
  nowMarkerPrefix: string;
}) => (
  <div
    data-slot="agent-schedules-now-marker"
    className="pointer-events-none absolute top-2 bottom-2 z-20 -translate-x-1/2"
    style={{ left: `${nowPercent}%` }}
  >
    <span className="inline-flex -translate-x-1/2 rounded-[5px] bg-primary px-1.5 py-0.5 font-mono text-[10px] font-semibold whitespace-nowrap text-primary-foreground tabular-nums">
      {nowMarkerPrefix}
      {currentTimeLabel}
    </span>
    <div className="mx-auto mt-1 h-[calc(100%-22px)] w-px bg-primary/70" />
  </div>
);

interface AgentScheduleTimelineTrackProps {
  timeline: AgentScheduleTimelineData;
  sortedRuns: readonly AgentScheduleTimelineRun[];
  selectedScheduleId: string | null;
  labels: AgentSchedulesScreenLabels;
  formatValue?: (val: number) => string;
  onSelectScheduleId: (scheduleId: string) => void;
}

const AgentScheduleTimelineTrack = (props: AgentScheduleTimelineTrackProps) => {
  const nowPercent = clampPercent(props.timeline.currentPositionPercent);
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="overflow-x-auto px-4 py-3 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <div className="relative min-w-[640px] rounded-xl bg-card px-4 pt-8 pb-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <AgentScheduleNowMarker
          nowPercent={nowPercent}
          currentTimeLabel={props.timeline.currentTimeLabel}
          nowMarkerPrefix={props.labels.nowMarkerPrefix}
        />
        <div className="relative h-11">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-border/70"
          />
          {props.sortedRuns.map((run) => (
            <AgentScheduleTimelineNode
              key={run.id}
              run={run}
              selected={props.selectedScheduleId === run.scheduleId}
              labels={props.labels}
              formatValue={props.formatValue}
              onSelectRun={props.onSelectScheduleId}
            />
          ))}
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-border/50 pt-2">
          {props.timeline.hours.map((hour) => (
            <span key={hour} className="font-mono text-[10px] text-muted-foreground tabular-nums">
              {hour}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

interface AgentSchedulesTimelineProps {
  timeline: AgentScheduleTimelineData;
  runs: readonly AgentScheduleTimelineRun[];
  selectedScheduleId: string | null;
  labels: AgentSchedulesScreenLabels;
  formatValue?: (val: number) => string;
  onSelectScheduleId: (scheduleId: string) => void;
}

const AgentSchedulesTimeline = ({
  timeline,
  runs,
  selectedScheduleId,
  labels,
  formatValue,
  onSelectScheduleId,
}: AgentSchedulesTimelineProps) => {
  const sortedRuns = [...runs];
  sortedRuns.sort((a, b) => a.positionPercent - b.positionPercent);

  return (
    <section
      data-slot="agent-schedules-timeline"
      aria-label={labels.timelineAriaLabel}
      className={`${agentSchedulesCardClass} border-b border-border/60`}
    >
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
        <div className="flex items-center gap-2">
          <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <h2 className="m-0 text-[12px] font-semibold text-foreground">
            {labels.timelineHeading}
          </h2>
          {timeline.windowLabel && (
            <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
              {timeline.windowLabel}
            </span>
          )}
        </div>
        <AgentScheduleTimelineLegend labels={labels} />
      </div>
      <AgentScheduleTimelineTrack
        timeline={timeline}
        sortedRuns={sortedRuns}
        selectedScheduleId={selectedScheduleId}
        labels={labels}
        formatValue={formatValue}
        onSelectScheduleId={onSelectScheduleId}
      />
    </section>
  );
};
const AgentScheduleProgressStrip = ({
  percent,
  formatValue,
}: {
  percent: number;
  formatValue?: (val: number) => string;
}) => {
  const clamped = clampPercent(percent);
  return (
    <div className="flex items-center gap-1.5">
      <progress value={clamped} max={100} className="sr-only" />
      <div aria-hidden="true" className="h-1.5 w-20 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-signal" style={{ width: `${clamped}%` }} />
      </div>
      <span className="font-mono text-[10.5px] font-medium text-info tabular-nums">
        {formatAgentSchedulesNumber(clamped, formatValue)}%
      </span>
    </div>
  );
};

const AgentScheduleRowMeta = ({
  item,
  enabled,
  isRunning,
  isTriggered,
  progress,
  labels,
  formatValue,
}: {
  item: AgentScheduleItem;
  enabled: boolean;
  isRunning: boolean;
  isTriggered: boolean;
  progress: number;
  labels: AgentSchedulesScreenLabels;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-muted-foreground">
    <span className="inline-flex items-center gap-1 rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] text-foreground tabular-nums">
      <Clock className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span>
        {labels.nextRunPrefix}
        {enabled ? item.nextRunCountdown : labels.pausedCountdownLabel}
      </span>
    </span>
    <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
      <Bot className="size-3 shrink-0" aria-hidden="true" />
      <span>
        {labels.agentPrefix}
        {item.agentName}
      </span>
    </span>
    {(item.lastRunAt || isTriggered) && (
      <span className="rounded-[5px] bg-secondary/55 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {labels.lastRunPrefix}
        {isTriggered ? labels.justTriggeredLabel : item.lastRunAt}
      </span>
    )}
    {isRunning && <AgentScheduleProgressStrip percent={progress} formatValue={formatValue} />}
  </div>
);

const AgentScheduleRowActions = ({
  item,
  enabled,
  isRunning,
  labels,
  onRunNow,
  onToggle,
}: {
  item: AgentScheduleItem;
  enabled: boolean;
  isRunning: boolean;
  labels: AgentSchedulesScreenLabels;
  onRunNow: (schedule: AgentScheduleItem) => void;
  onToggle: (schedule: AgentScheduleItem, nextEnabled: boolean) => void;
}) => (
  <div className="flex shrink-0 items-center gap-2.5 rounded-lg bg-card px-2 py-1 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <button
      type="button"
      disabled={isRunning}
      aria-label={labels.runNowAriaLabel(item.name)}
      onClick={() => onRunNow(item)}
      className={agentSchedulesSecondaryBtnClass}
    >
      <Play className="size-3" aria-hidden="true" />
      <span>{isRunning ? labels.runningActionLabel : labels.runNowAction}</span>
    </button>
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={labels.toggleScheduleAriaLabel(item.name)}
      onClick={() => onToggle(item, !enabled)}
      className={agentSchedulesSwitchTrackVariants({ checked: enabled })}
    >
      <span className={agentSchedulesSwitchThumbVariants({ checked: enabled })} />
    </button>
  </div>
);

interface AgentScheduleRowProps {
  item: AgentScheduleItem;
  enabled: boolean;
  selected: boolean;
  triggeredIds: readonly string[];
  labels: AgentSchedulesScreenLabels;
  formatValue?: (val: number) => string;
  onSelect: (schedule: AgentScheduleItem) => void;
  onRunNow: (schedule: AgentScheduleItem) => void;
  onToggle: (schedule: AgentScheduleItem, nextEnabled: boolean) => void;
}

const AgentScheduleRowTitleLine = ({
  item,
  displayStatus,
  labels,
  onSelect,
}: {
  item: AgentScheduleItem;
  displayStatus: ReturnType<typeof resolveScheduleDisplayStatus>;
  labels: AgentSchedulesScreenLabels;
  onSelect: (schedule: AgentScheduleItem) => void;
}) => (
  <div className="flex flex-wrap items-center gap-1.5">
    <button
      type="button"
      onClick={() => onSelect(item)}
      className="cursor-pointer appearance-none border-0 bg-transparent p-0 text-left text-[13px] font-semibold text-foreground outline-none hover:text-signal focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {item.name}
    </button>
    <span className="inline-flex items-center gap-1 rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-foreground tabular-nums">
      <Repeat className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span>
        {labels.cadencePrefix}
        {item.cadenceLabel}
      </span>
    </span>
    <span className={agentSchedulesStatusBadgeVariants({ status: displayStatus })}>
      {getScheduleStatusLabel(displayStatus, labels)}
    </span>
  </div>
);

const AgentScheduleRow = (props: AgentScheduleRowProps) => {
  const displayStatus = resolveScheduleDisplayStatus(props.item, props.enabled, props.triggeredIds);
  const isRunning = displayStatus === "running";
  const isTriggered = props.triggeredIds.includes(props.item.id);
  const progress = props.item.runningProgressPercent ?? (isTriggered ? 18 : 0);

  return (
    <li
      data-slot="agent-schedules-item"
      data-schedule-id={props.item.id}
      className={agentSchedulesRowVariants({ selected: props.selected })}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <AgentScheduleRowTitleLine
          item={props.item}
          displayStatus={displayStatus}
          labels={props.labels}
          onSelect={props.onSelect}
        />
        {props.item.description && (
          <p className="m-0 text-xs text-muted-foreground">{props.item.description}</p>
        )}
        <AgentScheduleRowMeta
          item={props.item}
          enabled={props.enabled}
          isRunning={isRunning}
          isTriggered={isTriggered}
          progress={progress}
          labels={props.labels}
          formatValue={props.formatValue}
        />
      </div>
      <AgentScheduleRowActions
        item={props.item}
        enabled={props.enabled}
        isRunning={isRunning}
        labels={props.labels}
        onRunNow={props.onRunNow}
        onToggle={props.onToggle}
      />
    </li>
  );
};

interface AgentSchedulesListProps {
  schedules: readonly AgentScheduleItem[];
  selectedScheduleId: string | null;
  statusFilter: AgentScheduleStatusFilter;
  controlledEnabledMap?: Readonly<Record<string, boolean>>;
  localEnabledMap: Readonly<Record<string, boolean>>;
  triggeredIds: readonly string[];
  labels: AgentSchedulesScreenLabels;
  formatValue?: (val: number) => string;
  onStatusFilterChange: (filter: AgentScheduleStatusFilter) => void;
  onSelectSchedule: (schedule: AgentScheduleItem) => void;
  onRunNow: (schedule: AgentScheduleItem) => void;
  onToggleSchedule: (schedule: AgentScheduleItem, nextEnabled: boolean) => void;
}

const AgentSchedulesList = (props: AgentSchedulesListProps) => (
  <section data-slot="agent-schedules-list" className={agentSchedulesCardClass}>
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <h2 className="m-0 text-[12px] font-semibold text-foreground">{props.labels.listHeading}</h2>
      <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
        <legend className="sr-only">{props.labels.filterLegend}</legend>
        {AGENT_SCHEDULE_STATUS_FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            aria-pressed={props.statusFilter === filter}
            onClick={() => props.onStatusFilterChange(filter)}
            className={agentSchedulesFilterChipVariants({ active: props.statusFilter === filter })}
          >
            {getScheduleFilterLabel(filter, props.labels)}
          </button>
        ))}
      </fieldset>
    </div>
    {props.schedules.length === 0 ? (
      <p className="m-0 border-b border-border/50 bg-card px-4 py-8 text-center text-xs text-muted-foreground">
        {props.labels.noMatchingSchedules}
      </p>
    ) : (
      <ul className="m-0 flex list-none flex-col p-0">
        {props.schedules.map((item) => (
          <AgentScheduleRow
            key={item.id}
            item={item}
            enabled={resolveScheduleEnabled(
              item,
              props.controlledEnabledMap,
              props.localEnabledMap,
            )}
            selected={props.selectedScheduleId === item.id}
            triggeredIds={props.triggeredIds}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelect={props.onSelectSchedule}
            onRunNow={props.onRunNow}
            onToggle={props.onToggleSchedule}
          />
        ))}
      </ul>
    )}
  </section>
);
interface AgentSchedulesCreateDialogProps {
  open: boolean;
  labels: AgentSchedulesScreenLabels;
  onClose: () => void;
  onSubmit: (draft: AgentScheduleDraft) => void;
}

const AgentScheduleCadenceRow = ({
  cadenceLabel,
  agentName,
  labels,
  onCadenceChange,
  onAgentChange,
}: {
  cadenceLabel: string;
  agentName: string;
  labels: AgentSchedulesScreenLabels;
  onCadenceChange: (val: string) => void;
  onAgentChange: (val: string) => void;
}) => {
  const cadenceId = useId();
  const agentId = useId();
  return (
    <div className="grid grid-cols-1 gap-3 @[420px]:grid-cols-2">
      <div className="flex flex-col gap-1">
        <label htmlFor={cadenceId} className="text-xs font-medium text-foreground">
          {labels.dialogCadenceLabel}
        </label>
        <select
          id={cadenceId}
          value={cadenceLabel}
          onChange={(event) => onCadenceChange(event.target.value)}
          className={agentSchedulesInputClass}
        >
          {AGENT_SCHEDULE_CADENCE_PRESETS.map((preset) => (
            <option key={preset} value={preset}>
              {preset}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={agentId} className="text-xs font-medium text-foreground">
          {labels.dialogAgentLabel}
        </label>
        <input
          id={agentId}
          type="text"
          value={agentName}
          onChange={(event) => onAgentChange(event.target.value)}
          placeholder={labels.dialogAgentPlaceholder}
          className={agentSchedulesInputClass}
        />
      </div>
    </div>
  );
};

interface AgentScheduleFormFieldsProps {
  name: string;
  cadenceLabel: string;
  agentName: string;
  description: string;
  labels: AgentSchedulesScreenLabels;
  onNameChange: (val: string) => void;
  onCadenceChange: (val: string) => void;
  onAgentChange: (val: string) => void;
  onDescriptionChange: (val: string) => void;
}

const AgentScheduleFormFields = (props: AgentScheduleFormFieldsProps) => {
  const nameId = useId();
  const descId = useId();
  return (
    <>
      <div className="flex flex-col gap-1">
        <label htmlFor={nameId} className="text-xs font-medium text-foreground">
          {props.labels.dialogNameLabel}
        </label>
        <input
          id={nameId}
          type="text"
          required
          value={props.name}
          onChange={(event) => props.onNameChange(event.target.value)}
          placeholder={props.labels.dialogNamePlaceholder}
          className={agentSchedulesInputClass}
        />
      </div>
      <AgentScheduleCadenceRow
        cadenceLabel={props.cadenceLabel}
        agentName={props.agentName}
        labels={props.labels}
        onCadenceChange={props.onCadenceChange}
        onAgentChange={props.onAgentChange}
      />
      <div className="flex flex-col gap-1">
        <label htmlFor={descId} className="text-xs font-medium text-foreground">
          {props.labels.dialogDescriptionLabel}
        </label>
        <textarea
          id={descId}
          rows={2}
          value={props.description}
          onChange={(event) => props.onDescriptionChange(event.target.value)}
          placeholder={props.labels.dialogDescriptionPlaceholder}
          className="box-border w-full resize-y rounded-lg border-0 bg-card p-2 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:shadow-[0_0_0_1px_var(--ui-ring)]"
        />
      </div>
    </>
  );
};

const AgentScheduleDialogActions = ({
  submitDisabled,
  labels,
  onClose,
}: {
  submitDisabled: boolean;
  labels: AgentSchedulesScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex items-center justify-end gap-2 pt-1">
    <button type="button" onClick={onClose} className={agentSchedulesSecondaryBtnClass}>
      {labels.dialogCancel}
    </button>
    <button type="submit" disabled={submitDisabled} className={agentSchedulesPrimaryBtnClass}>
      {labels.dialogSubmit}
    </button>
  </div>
);

const useScheduleDialogForm = (
  labels: AgentSchedulesScreenLabels,
  onSubmit: (draft: AgentScheduleDraft) => void,
  onClose: () => void,
) => {
  const [name, setName] = useState("");
  const [cadenceLabel, setCadenceLabel] = useState(AGENT_SCHEDULE_CADENCE_PRESETS[0] ?? "每小时");
  const [agentName, setAgentName] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;
    onSubmit({
      name: trimmedName,
      cadenceLabel,
      agentName: agentName.trim() || labels.dialogDefaultAgent,
      description: description.trim() || undefined,
    });
    setName("");
    setAgentName("");
    setDescription("");
    onClose();
  };

  return {
    name,
    setName,
    cadenceLabel,
    setCadenceLabel,
    agentName,
    setAgentName,
    description,
    setDescription,
    handleSubmit,
  };
};

const AgentSchedulesCreateDialog = ({
  open,
  labels,
  onClose,
  onSubmit,
}: AgentSchedulesCreateDialogProps) => {
  const titleId = useId();
  const form = useScheduleDialogForm(labels, onSubmit, onClose);
  if (!open) return null;

  return (
    <div className={agentSchedulesDialogBackdropClass}>
      <dialog open aria-labelledby={titleId} className={agentSchedulesDialogClass}>
        <div className="flex flex-col gap-1">
          <h2 id={titleId} className="m-0 text-base font-semibold text-foreground">
            {labels.dialogTitle}
          </h2>
          <p className="m-0 text-xs text-muted-foreground">{labels.dialogSubtitle}</p>
        </div>
        <form onSubmit={form.handleSubmit} className="flex flex-col gap-3">
          <AgentScheduleFormFields
            name={form.name}
            cadenceLabel={form.cadenceLabel}
            agentName={form.agentName}
            description={form.description}
            labels={labels}
            onNameChange={form.setName}
            onCadenceChange={form.setCadenceLabel}
            onAgentChange={form.setAgentName}
            onDescriptionChange={form.setDescription}
          />
          <AgentScheduleDialogActions
            submitDisabled={form.name.trim().length === 0}
            labels={labels}
            onClose={onClose}
          />
        </form>
      </dialog>
    </div>
  );
};
const TIMELINE_RUN_TO_BADGE: Record<
  AgentScheduleTimelineRun["status"],
  "succeeded" | "running" | "failed" | "idle"
> = {
  completed: "succeeded",
  running: "running",
  failed: "failed",
  upcoming: "idle",
};

const AgentScheduleDetailHeader = ({
  name,
  displayStatus,
  labels,
  onClose,
}: {
  name: string;
  displayStatus: AgentScheduleLastStatus | "paused";
  labels: AgentSchedulesScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex min-h-10 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-card px-3.5 py-1.5">
    <div className="flex min-w-0 items-center gap-1.5">
      <h3 className="m-0 truncate text-[12px] font-semibold text-foreground">{name}</h3>
      <span className={agentSchedulesStatusBadgeVariants({ status: displayStatus })}>
        {getScheduleStatusLabel(displayStatus, labels)}
      </span>
    </div>
    <button
      type="button"
      aria-label={labels.dialogCancel}
      onClick={onClose}
      className={agentSchedulesSecondaryBtnClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

const AgentScheduleDetailMeta = ({
  schedule,
  enabled,
  labels,
}: {
  schedule: AgentScheduleItem;
  enabled: boolean;
  labels: AgentSchedulesScreenLabels;
}) => (
  <dl className="m-0 flex flex-col gap-2 rounded-xl bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <div className="flex items-center justify-between gap-2 text-[11.5px]">
      <dt className="inline-flex items-center gap-1 text-muted-foreground">
        <Repeat className="size-3" aria-hidden="true" />
        <span>{labels.cadencePrefix}</span>
      </dt>
      <dd className="m-0 rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] text-foreground tabular-nums">
        {schedule.cadenceLabel}
      </dd>
    </div>
    <div className="flex items-center justify-between gap-2 border-t border-border/50 pt-2 text-[11.5px]">
      <dt className="inline-flex items-center gap-1 text-muted-foreground">
        <Clock className="size-3" aria-hidden="true" />
        <span>{labels.nextRunPrefix}</span>
      </dt>
      <dd className="m-0 rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] text-foreground tabular-nums">
        {enabled ? schedule.nextRunCountdown : labels.pausedCountdownLabel}
      </dd>
    </div>
    <div className="flex items-center justify-between gap-2 border-t border-border/50 pt-2 text-[11.5px]">
      <dt className="inline-flex items-center gap-1 text-muted-foreground">
        <Bot className="size-3" aria-hidden="true" />
        <span>{labels.agentPrefix}</span>
      </dt>
      <dd className="m-0 truncate text-[11.5px] font-medium text-foreground">
        {schedule.agentName}
      </dd>
    </div>
  </dl>
);

const AgentScheduleDetailRuns = ({
  runs,
  labels,
}: {
  runs: readonly AgentScheduleTimelineRun[];
  labels: AgentSchedulesScreenLabels;
}) => {
  if (runs.length === 0) return null;
  return (
    <div className="overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]">
      <div className="border-b border-border/50 px-3 py-2 text-[11.5px] font-semibold text-foreground">
        {labels.timelineHeading}
      </div>
      <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
        {runs.map((run) => (
          <li
            key={run.id}
            className="flex items-center justify-between gap-2 px-3 py-2 text-[11.5px]"
          >
            <span className="font-mono text-foreground tabular-nums">{run.timeLabel}</span>
            <span
              className={agentSchedulesStatusBadgeVariants({
                status: TIMELINE_RUN_TO_BADGE[run.status],
              })}
            >
              {getTimelineRunStatusLabel(run.status, labels)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

interface AgentSchedulesDetailDockProps {
  schedule: AgentScheduleItem | null;
  enabled: boolean;
  triggeredIds: readonly string[];
  runs: readonly AgentScheduleTimelineRun[];
  labels: AgentSchedulesScreenLabels;
  onClose: () => void;
}

const AgentSchedulesDetailDock = (props: AgentSchedulesDetailDockProps) => {
  const dockId = useId();
  if (!props.schedule) return null;
  const displayStatus = resolveScheduleDisplayStatus(
    props.schedule,
    props.enabled,
    props.triggeredIds,
  );
  const scheduleRuns = props.runs.filter((run) => run.scheduleId === props.schedule?.id);

  return (
    <aside
      aria-label={`${props.schedule.name} (${dockId})`}
      data-slot="agent-schedules-detail-dock"
      data-schedule-id={props.schedule.id}
      className="flex min-h-0 flex-col border-t border-border/60 bg-card @[960px]:w-[300px] @[960px]:shrink-0 @[960px]:border-t-0 @[960px]:border-l"
    >
      <AgentScheduleDetailHeader
        name={props.schedule.name}
        displayStatus={displayStatus}
        labels={props.labels}
        onClose={props.onClose}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3.5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        {props.schedule.description && (
          <p className="m-0 text-xs leading-relaxed text-muted-foreground">
            {props.schedule.description}
          </p>
        )}
        <AgentScheduleDetailMeta
          schedule={props.schedule}
          enabled={props.enabled}
          labels={props.labels}
        />
        <AgentScheduleDetailRuns runs={scheduleRuns} labels={props.labels} />
      </div>
    </aside>
  );
};
const EMPTY_AGENT_SCHEDULES_DATA: AgentSchedulesScreenData = {
  timeline: { currentTimeLabel: "00:00", currentPositionPercent: 50, hours: [], runs: [] },
  schedules: [],
};

const countScheduleStats = (
  allSchedules: readonly AgentScheduleItem[],
  triggeredIds: readonly string[],
  controlledEnabledMap?: Readonly<Record<string, boolean>>,
  localEnabledMap?: Readonly<Record<string, boolean>>,
) => {
  let enabledCount = 0;
  let runningCount = 0;
  for (const item of allSchedules) {
    const enabled = resolveScheduleEnabled(item, controlledEnabledMap, localEnabledMap);
    if (enabled) enabledCount += 1;
    if (resolveScheduleDisplayStatus(item, enabled, triggeredIds) === "running") {
      runningCount += 1;
    }
  }
  return { enabledCount, runningCount };
};

const useAgentSchedulesMutations = <TSource,>(
  props: AgentSchedulesScreenProps<TSource>,
  labels: AgentSchedulesScreenLabels,
) => {
  const [localEnabledMap, setLocalEnabledMap] = useState<Readonly<Record<string, boolean>>>(() =>
    Object.create(null),
  );
  const [triggeredIds, setTriggeredIds] = useState<readonly string[]>([]);
  const [createdSchedules, setCreatedSchedules] = useState<readonly AgentScheduleItem[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleToggle = useCallback(
    (schedule: AgentScheduleItem, nextEnabled: boolean) => {
      if (props.enabledMap === undefined) {
        setLocalEnabledMap((prev) => ({ ...prev, [schedule.id]: nextEnabled }));
      }
      props.onToggleSchedule?.(schedule, nextEnabled);
    },
    [props],
  );
  const handleRunNow = useCallback(
    (schedule: AgentScheduleItem) => {
      setTriggeredIds((prev) => (prev.includes(schedule.id) ? prev : [...prev, schedule.id]));
      props.onRunNow?.(schedule);
    },
    [props],
  );
  const handleCreate = useCallback(
    (draft: AgentScheduleDraft) => {
      const next = createScheduleFromDraft(
        draft,
        createdSchedules.length + 1,
        labels.createdNextRunLabel,
      );
      setCreatedSchedules((prev) => [next, ...prev]);
      props.onCreateSchedule?.(draft);
    },
    [createdSchedules.length, labels.createdNextRunLabel, props],
  );

  return {
    localEnabledMap,
    triggeredIds,
    createdSchedules,
    dialogOpen,
    setDialogOpen,
    handleToggle,
    handleRunNow,
    handleCreate,
  };
};

const useAgentSchedulesDerived = (
  model: AgentSchedulesScreenData,
  createdSchedules: readonly AgentScheduleItem[],
  statusFilter: AgentScheduleStatusFilter,
  selectedScheduleId: string | null,
  triggeredIds: readonly string[],
  controlledEnabledMap?: Readonly<Record<string, boolean>>,
  localEnabledMap?: Readonly<Record<string, boolean>>,
) => {
  const allSchedules = useMemo(
    () => [...createdSchedules, ...model.schedules],
    [createdSchedules, model.schedules],
  );
  const visibleSchedules = useMemo(
    () =>
      filterSchedulesByStatus(allSchedules, statusFilter, controlledEnabledMap, localEnabledMap),
    [allSchedules, controlledEnabledMap, localEnabledMap, statusFilter],
  );
  const stats = useMemo(
    () => countScheduleStats(allSchedules, triggeredIds, controlledEnabledMap, localEnabledMap),
    [allSchedules, controlledEnabledMap, localEnabledMap, triggeredIds],
  );
  const selectedSchedule = useMemo(
    () =>
      selectedScheduleId
        ? (allSchedules.find((item) => item.id === selectedScheduleId) ?? null)
        : null,
    [allSchedules, selectedScheduleId],
  );
  const timelineRuns = useMemo(() => {
    const triggered = allSchedules.filter((item) => triggeredIds.includes(item.id));
    return mergeScheduleTimelineRuns(
      model.timeline.runs,
      triggered,
      model.timeline.currentTimeLabel,
      model.timeline.currentPositionPercent,
    );
  }, [allSchedules, model.timeline, triggeredIds]);

  return { allSchedules, visibleSchedules, ...stats, selectedSchedule, timelineRuns };
};

const useAgentSchedulesControls = <TSource,>(props: AgentSchedulesScreenProps<TSource>) => {
  const [statusFilter, setStatusFilter] = useAgentSchedulesControlledState(
    props.statusFilter,
    props.defaultStatusFilter ?? "all",
    props.onStatusFilterChange,
  );
  const [selectedScheduleId, setSelectedScheduleId] = useAgentSchedulesControlledState<
    string | null
  >(props.selectedScheduleId, props.defaultSelectedScheduleId ?? null);
  return { statusFilter, setStatusFilter, selectedScheduleId, setSelectedScheduleId };
};

const useAgentSchedulesState = <TSource,>(props: AgentSchedulesScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentSchedulesScreenData, TSource>(props);
  const model = useMemo<AgentSchedulesScreenData>(
    () => adapted ?? EMPTY_AGENT_SCHEDULES_DATA,
    [adapted],
  );
  const labels = useMemo<AgentSchedulesScreenLabels>(
    () => ({ ...DEFAULT_AGENT_SCHEDULES_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useAgentSchedulesControls(props);
  const mutations = useAgentSchedulesMutations(props, labels);
  const derived = useAgentSchedulesDerived(
    model,
    mutations.createdSchedules,
    controls.statusFilter,
    controls.selectedScheduleId,
    mutations.triggeredIds,
    props.enabledMap,
    mutations.localEnabledMap,
  );
  const selectScheduleById = useCallback(
    (scheduleId: string | null) => {
      const nextId = scheduleId && controls.selectedScheduleId !== scheduleId ? scheduleId : null;
      controls.setSelectedScheduleId(nextId);
      const found = nextId
        ? (derived.allSchedules.find((item) => item.id === nextId) ?? null)
        : null;
      props.onSelectSchedule?.(found);
    },
    [controls, derived.allSchedules, props],
  );
  return {
    model,
    labels,
    ...controls,
    selectScheduleById,
    ...derived,
    ...mutations,
    resolvedStatus: resolveDataStatus(props.status, isAgentSchedulesDataEmpty(adapted)),
  };
};
interface AgentSchedulesBodyProps<TSource> {
  state: ReturnType<typeof useAgentSchedulesState<TSource>>;
  controlledEnabledMap?: Readonly<Record<string, boolean>>;
  formatValue?: (val: number) => string;
}

const AgentSchedulesMainContent = <TSource,>({
  state,
  controlledEnabledMap,
  formatValue,
}: AgentSchedulesBodyProps<TSource>) => {
  const selectedEnabled = state.selectedSchedule
    ? resolveScheduleEnabled(state.selectedSchedule, controlledEnabledMap, state.localEnabledMap)
    : false;
  return (
    <div className="flex min-h-0 flex-1 flex-col @[960px]:flex-row">
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={agentSchedulesScrollClass}
      >
        <AgentSchedulesTimeline
          timeline={state.model.timeline}
          runs={state.timelineRuns}
          selectedScheduleId={state.selectedScheduleId}
          labels={state.labels}
          formatValue={formatValue}
          onSelectScheduleId={state.selectScheduleById}
        />
        <AgentSchedulesList
          schedules={state.visibleSchedules}
          selectedScheduleId={state.selectedScheduleId}
          statusFilter={state.statusFilter}
          controlledEnabledMap={controlledEnabledMap}
          localEnabledMap={state.localEnabledMap}
          triggeredIds={state.triggeredIds}
          labels={state.labels}
          formatValue={formatValue}
          onStatusFilterChange={state.setStatusFilter}
          onSelectSchedule={(item) => state.selectScheduleById(item.id)}
          onRunNow={state.handleRunNow}
          onToggleSchedule={state.handleToggle}
        />
      </div>
      <AgentSchedulesDetailDock
        schedule={state.selectedSchedule}
        enabled={selectedEnabled}
        triggeredIds={state.triggeredIds}
        runs={state.timelineRuns}
        labels={state.labels}
        onClose={() => state.selectScheduleById(null)}
      />
    </div>
  );
};

const AgentSchedulesBody = <TSource,>({
  state,
  controlledEnabledMap,
  formatValue,
}: AgentSchedulesBodyProps<TSource>) => (
  <div className="relative flex min-h-0 flex-1 flex-col">
    <AgentSchedulesHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      workspaceName={state.model.workspaceName}
      enabledCount={state.enabledCount}
      totalCount={state.allSchedules.length}
      runningCount={state.runningCount}
      labels={state.labels}
      formatValue={formatValue}
      onOpenCreateDialog={() => state.setDialogOpen(true)}
    />
    <AgentSchedulesMainContent
      state={state}
      controlledEnabledMap={controlledEnabledMap}
      formatValue={formatValue}
    />
    <AgentSchedulesCreateDialog
      open={state.dialogOpen}
      labels={state.labels}
      onClose={() => state.setDialogOpen(false)}
      onSubmit={state.handleCreate}
    />
  </div>
);

export const AgentSchedulesScreen = <TSource = AgentSchedulesScreenData,>(
  props: AgentSchedulesScreenProps<TSource>,
) => {
  const state = useAgentSchedulesState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentSchedulesProps(props);
  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-schedules-screen"
      className={cn(agentSchedulesRootVariants({ inShell }), !inShell && props.className)}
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
        <AgentSchedulesBody
          state={state}
          controlledEnabledMap={props.enabledMap}
          formatValue={props.formatValue}
        />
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
