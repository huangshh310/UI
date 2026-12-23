/**
 * AgentsRoadmapScreen 纯函数筛选、周次分组、甘特几何定位与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentsRoadmapAgent,
  AgentsRoadmapDay,
  AgentsRoadmapScreenBaseProps,
  AgentsRoadmapScreenData,
  AgentsRoadmapScreenLabels,
  AgentsRoadmapStatus,
  AgentsRoadmapStatusFilter,
  AgentsRoadmapTask,
} from "./agents-roadmap-screen.types.js";

export const ROADMAP_DAY_WIDTH = 56;
export const ROADMAP_LANE_WIDTH = 224;

export const ROADMAP_STATUS_FILTERS: readonly AgentsRoadmapStatusFilter[] = [
  "all",
  "on_track",
  "delayed",
  "awaiting_approval",
  "blocked",
];

export const DEFAULT_AGENTS_ROADMAP_SCREEN_LABELS: AgentsRoadmapScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  filterRegionLabel: "路线图状态与智能体筛选",
  timelineRegionLabel: "多智能体逐日时间轴甘特轨道",
  detailRegionLabel: "路线图任务详情摘要",
  statusAll: "全部",
  statusOnTrack: "正常推进",
  statusDelayed: "延期告警",
  statusAwaitingApproval: "等待你审批",
  statusBlocked: "等待上游依赖",
  agentFilterLabel: "负责智能体",
  allAgentsOption: "全部智能体",
  tasksSummary: (visible, total) => `显示 ${visible} / ${total} 项工作`,
  todayTag: "今天",
  overdueBadge: (days) => `逾期 ${days} 天`,
  blockedPrefix: "阻塞：",
  trackColumnHeading: "负责智能体与工作项",
  ownerHeading: "负责智能体",
  windowHeading: "排期窗口",
  milestoneHeading: "落地节点",
  dependencyHeading: "上游依赖与阻塞",
  deliverablesHeading: "阶段交付物",
  progressHeading: "推进进度",
  summaryHeading: "任务说明",
  unblockAction: "解除依赖阻塞",
  approveUnblockAction: "批准放行",
  unblockedDoneTag: "已触发放行",
  closeDetailLabel: "关闭任务详情",
  noMatchingTasksHint: "当前筛选条件下暂无匹配的路线图工作项。",
  daySpanSummary: (start, end, days) => `${start} 至 ${end}（${days} 天）`,
};

export const formatRoadmapNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : String(value);

export const isAgentsRoadmapScreenEmpty = (data?: AgentsRoadmapScreenData): boolean => {
  if (!data) return true;
  return data.days.length === 0 || data.tasks.length === 0;
};

export const getRoadmapStatusLabel = (
  status: AgentsRoadmapStatusFilter,
  labels: AgentsRoadmapScreenLabels,
): string => {
  const map: Record<AgentsRoadmapStatusFilter, string> = {
    all: labels.statusAll,
    on_track: labels.statusOnTrack,
    delayed: labels.statusDelayed,
    awaiting_approval: labels.statusAwaitingApproval,
    blocked: labels.statusBlocked,
  };
  return map[status];
};

export const countRoadmapStatuses = (
  tasks: readonly AgentsRoadmapTask[],
  agentFilter: string,
): Record<AgentsRoadmapStatusFilter, number> => {
  const counts: Record<AgentsRoadmapStatusFilter, number> = {
    all: 0,
    on_track: 0,
    delayed: 0,
    awaiting_approval: 0,
    blocked: 0,
  };
  for (const task of tasks) {
    if (agentFilter !== "all" && task.agentId !== agentFilter) continue;
    counts.all += 1;
    counts[task.status] += 1;
  }
  return counts;
};

export const filterRoadmapTasks = (
  tasks: readonly AgentsRoadmapTask[],
  statusFilter: AgentsRoadmapStatusFilter,
  agentFilter: string,
): readonly AgentsRoadmapTask[] =>
  tasks.filter((task) => {
    if (agentFilter !== "all" && task.agentId !== agentFilter) return false;
    if (statusFilter !== "all" && task.status !== statusFilter) return false;
    return true;
  });

export interface RoadmapWeekGroup {
  label: string;
  span: number;
}

export const groupRoadmapWeeks = (
  days: readonly AgentsRoadmapDay[],
): readonly RoadmapWeekGroup[] => {
  const groups: RoadmapWeekGroup[] = [];
  for (const day of days) {
    const label = day.weekLabel ?? "";
    const last = groups[groups.length - 1];
    if (last && last.label === label) {
      last.span += 1;
    } else {
      groups.push({ label, span: 1 });
    }
  }
  return groups;
};

export const computeRoadmapBarRect = (
  task: AgentsRoadmapTask,
  dayCount: number,
): { left: number; width: number } => {
  if (dayCount <= 0) return { left: 0, width: ROADMAP_DAY_WIDTH };
  const clampedStart = Math.min(dayCount - 1, Math.max(0, task.startDayIndex));
  const clampedSpan = Math.min(dayCount - clampedStart, Math.max(1, task.durationDays));
  return {
    left: clampedStart * ROADMAP_DAY_WIDTH + 4,
    width: Math.max(ROADMAP_DAY_WIDTH - 8, clampedSpan * ROADMAP_DAY_WIDTH - 8),
  };
};

export const formatRoadmapWindow = (
  task: AgentsRoadmapTask,
  days: readonly AgentsRoadmapDay[],
  labels: AgentsRoadmapScreenLabels,
  formatValue?: (value: number) => string,
): string => {
  const startDay = days[Math.max(0, task.startDayIndex)];
  const endIdx = Math.min(days.length - 1, Math.max(0, task.startDayIndex + task.durationDays - 1));
  const endDay = days[endIdx];
  if (!startDay || !endDay) return "—";
  return labels.daySpanSummary(
    startDay.label,
    endDay.label,
    formatRoadmapNumber(task.durationDays, formatValue),
  );
};

export const resolveRoadmapInitials = (agent?: AgentsRoadmapAgent): string => {
  if (!agent) return "AI";
  if (agent.initials) return agent.initials;
  return agent.name.trim().slice(0, 2).toUpperCase() || "AI";
};

export const canUnblockRoadmapTask = (task: AgentsRoadmapTask): boolean =>
  task.canUnblock ??
  (task.status === "blocked" || task.status === "awaiting_approval" || task.status === "delayed");

export const resolveUnblockButtonText = (
  task: AgentsRoadmapTask,
  labels: AgentsRoadmapScreenLabels,
): string => {
  if (task.unblockActionLabel) return task.unblockActionLabel;
  return task.status === "awaiting_approval" ? labels.approveUnblockAction : labels.unblockAction;
};

export const resolveTaskStatusForBadge = (
  task: AgentsRoadmapTask,
  unblockedIds: readonly string[],
): AgentsRoadmapStatus => (unblockedIds.includes(task.id) ? "on_track" : task.status);

export const useRoadmapControlledState = <T>(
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

export const stripAgentsRoadmapScreenProps = (
  props: AgentsRoadmapScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    statusFilter: _sf,
    defaultStatusFilter: _dsf,
    onStatusFilterChange: _osfc,
    agentFilter: _af,
    defaultAgentFilter: _daf,
    onAgentFilterChange: _oafc,
    selectedTaskId: _sti,
    defaultSelectedTaskId: _dsti,
    onSelectTask: _ost,
    onUnblockTask: _out,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
