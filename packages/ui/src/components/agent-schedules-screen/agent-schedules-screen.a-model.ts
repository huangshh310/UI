import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AgentScheduleDraft,
  AgentScheduleItem,
  AgentScheduleLastStatus,
  AgentScheduleStatusFilter,
  AgentScheduleTimelineRun,
  AgentScheduleTimelineRunStatus,
  AgentSchedulesScreenBaseProps,
  AgentSchedulesScreenData,
  AgentSchedulesScreenLabels,
} from "./agent-schedules-screen.types.js";

export const AGENT_SCHEDULE_STATUS_FILTERS: readonly AgentScheduleStatusFilter[] = [
  "all",
  "enabled",
  "paused",
];

export const AGENT_SCHEDULE_CADENCE_PRESETS: readonly string[] = [
  "每小时",
  "每 30 分钟",
  "工作日 09:00",
  "每日 02:30",
  "每周一 10:00",
];

export const DEFAULT_AGENT_SCHEDULES_LABELS: AgentSchedulesScreenLabels = {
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

export const isAgentSchedulesDataEmpty = (data?: AgentSchedulesScreenData): boolean => {
  if (!data) return true;
  return data.schedules.length === 0 && data.timeline.runs.length === 0;
};

export const clampPercent = (value: number): number =>
  Math.min(100, Math.max(0, Math.round(value)));

export const formatAgentSchedulesNumber = (
  value: number,
  formatter?: (val: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(Math.round(value)));

export const resolveScheduleEnabled = (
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

export const resolveScheduleDisplayStatus = (
  item: AgentScheduleItem,
  enabled: boolean,
  triggeredIds: readonly string[],
): AgentScheduleLastStatus | "paused" => {
  if (triggeredIds.includes(item.id) || item.lastStatus === "running") return "running";
  if (!enabled) return "paused";
  return item.lastStatus;
};

export const getScheduleStatusLabel = (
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

export const getTimelineRunStatusLabel = (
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

export const getScheduleFilterLabel = (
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

export const filterSchedulesByStatus = (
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

export const createScheduleFromDraft = (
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

export const mergeScheduleTimelineRuns = (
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

export const useAgentSchedulesControlledState = <T>(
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

export const stripAgentSchedulesProps = (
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
