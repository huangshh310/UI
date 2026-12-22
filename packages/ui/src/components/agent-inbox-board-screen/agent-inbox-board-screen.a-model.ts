/**
 * AgentInboxBoardScreen 纯函数状态计算、过滤规则、默认文案与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AgentInboxAgentOption,
  AgentInboxBoardData,
  AgentInboxBoardLabels,
  AgentInboxBoardScreenBaseProps,
  AgentInboxColumnKey,
  AgentInboxRiskLevel,
  AgentInboxBoardTask,
} from "./agent-inbox-board-screen.types.js";

export const AGENT_INBOX_COLUMNS: readonly AgentInboxColumnKey[] = ["needs_you", "running", "done"];

export const DEFAULT_AGENT_INBOX_BOARD_LABELS: AgentInboxBoardLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  boardRegionLabel: "后台智能体任务三列看板",
  drawerRegionLabel: "任务详情审阅面板",
  columnNeedsYou: "需要你处理",
  columnRunning: "运行中",
  columnDone: "已完成",
  searchLabel: "搜索智能体任务",
  searchPlaceholder: "搜索任务标题、编号或摘要…",
  clearSearchLabel: "清空搜索",
  agentFilterLegend: "按智能体筛选任务",
  agentFilterAll: "全部智能体",
  resetFilters: "重置筛选",
  filteredSummary: (matched, total) => `显示 ${matched} / ${total} 项任务`,
  needsYouSummary: (count) => `${count} 项待处理`,
  runningSummary: (count) => `${count} 项运行中`,
  doneSummary: (count) => `${count} 项已完成`,
  emptyColumnHint: "当前筛选条件下暂无任务",
  riskLow: "低风险",
  riskMedium: "中风险",
  riskHigh: "高风险",
  durationLabel: (ms) => `${ms} ms`,
  drawerTitle: "任务审阅",
  closeDrawerLabel: "关闭任务审阅面板",
  summaryHeading: "产出摘要",
  artifactHeading: "关联产物",
  risksHeading: "风险与核查要点",
  noRisksHint: "自动检查未发现额外风险项",
  logsHeading: "执行日志",
  noLogsHint: "暂无执行日志输出",
  approveTask: "批准",
  approvedBadge: "已批准",
  retryTask: "重试",
  retriedBadge: "已重新排队",
  openTask: "打开产物",
  blockedArtifactLink: "已拦截非安全协议产物链接",
};

export interface InboxTaskOverride {
  column?: AgentInboxColumnKey;
  actionState?: "approved" | "retried";
}

export const formatInboxNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const isAgentInboxBoardDataEmpty = (data?: AgentInboxBoardData): boolean => {
  if (!data) return true;
  return data.tasks.length === 0;
};

export const getInboxColumnLabel = (
  column: AgentInboxColumnKey,
  labels: AgentInboxBoardLabels,
): string => {
  const map: Record<AgentInboxColumnKey, string> = {
    needs_you: labels.columnNeedsYou,
    running: labels.columnRunning,
    done: labels.columnDone,
  };
  return map[column];
};

export const getInboxRiskLabel = (
  risk: AgentInboxRiskLevel,
  labels: AgentInboxBoardLabels,
): string => {
  const map: Record<AgentInboxRiskLevel, string> = {
    low: labels.riskLow,
    medium: labels.riskMedium,
    high: labels.riskHigh,
  };
  return map[risk];
};

export const isSafeInboxHref = (href?: string): boolean => {
  if (!href) return false;
  try {
    const parsed = new URL(href);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const resolveInboxAgentOptions = (
  data: AgentInboxBoardData,
): readonly AgentInboxAgentOption[] => {
  const seen = new Map<string, AgentInboxAgentOption>();
  for (const agent of data.agents ?? []) {
    seen.set(agent.id, agent);
  }
  for (const task of data.tasks) {
    if (!seen.has(task.agentId)) {
      seen.set(task.agentId, { id: task.agentId, name: task.agentName });
    }
  }
  return [...seen.values()];
};

export const resolveInboxEffectiveTasks = (
  tasks: readonly AgentInboxBoardTask[],
  overrides: Readonly<Record<string, InboxTaskOverride>>,
): readonly AgentInboxBoardTask[] =>
  tasks.map((task) => {
    const override = Object.hasOwn(overrides, task.id) ? overrides[task.id] : undefined;
    if (!override?.column || override.column === task.column) return task;
    return { ...task, column: override.column };
  });

export const filterInboxTasks = (
  tasks: readonly AgentInboxBoardTask[],
  query: string,
  agentFilter: string,
): readonly AgentInboxBoardTask[] => {
  const needle = query.trim().toLowerCase();
  return tasks.filter((task) => {
    if (agentFilter !== "all" && task.agentId !== agentFilter) return false;
    if (!needle) return true;
    const haystack = [
      task.title,
      task.code ?? "",
      task.agentName,
      task.summary,
      ...(task.tags ?? []),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });
};

export const countInboxColumns = (
  tasks: readonly AgentInboxBoardTask[],
): Record<AgentInboxColumnKey, number> => {
  const counts: Record<AgentInboxColumnKey, number> = { needs_you: 0, running: 0, done: 0 };
  for (const task of tasks) {
    counts[task.column] += 1;
  }
  return counts;
};

export const useInboxControlledState = <T>(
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

export const stripAgentInboxBoardProps = (
  props: AgentInboxBoardScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    searchQuery: _sq,
    defaultSearchQuery: _dsq,
    onSearchQueryChange: _osqc,
    agentFilter: _af,
    defaultAgentFilter: _daf,
    onAgentFilterChange: _oafc,
    selectedTaskId: _sti,
    defaultSelectedTaskId: _dsti,
    onSelectTask: _ost,
    onApproveTask: _oat,
    onRetryTask: _ort,
    onOpenTask: _oot,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
