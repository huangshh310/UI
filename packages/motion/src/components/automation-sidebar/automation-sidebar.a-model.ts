import type {
  AutomationNavItem,
  AutomationRunStatus,
  AutomationSidebarLabels,
  AutomationWorkflowItem,
} from "./automation-sidebar.types.js";

export const AUTOMATION_USAGE_HIGH_RATIO = 0.9;
export const AUTOMATION_MAX_RUN_PILLS = 8;

export const DEFAULT_AUTOMATION_MARK: readonly number[] = [1, 0, 1, 0, 1, 0, 1, 1, 0];

export const DEFAULT_AUTOMATION_SIDEBAR_LABELS: AutomationSidebarLabels = {
  loading: "正在加载工作流导航…",
  empty: "暂无工作流导航数据",
  error: "工作流导航加载失败",
  retry: "重试",
  sidebarLabel: "导航菜单",
  primaryNavLabel: "主导航",
  collapseLabel: "收起侧边栏",
  expandLabel: "展开侧边栏",
  searchLabel: "搜索工作流",
  flowsGroupLabel: "置顶工作流",
  addFlowLabel: "新建置顶工作流",
  runningNowLabel: "运行中",
  pausedLabel: "已暂停",
  lastRunsPrefix: "最近运行：",
  runOkUnit: "次成功",
  runFailedUnit: "次失败",
  runSkippedUnit: "次跳过",
  runRunningUnit: "次运行中",
  settingsLabel: "账户与工作区设置",
  workspaceSwitchLabel: "切换工作区",
};

const VALID_RUN_STATUSES = new Set<string>(["ok", "failed", "skipped", "running"]);

export const isValidAutomationRun = (value: string): value is AutomationRunStatus =>
  VALID_RUN_STATUSES.has(value);

export const sanitizeAutomationRuns = (runs?: readonly string[]): AutomationRunStatus[] => {
  if (!runs || runs.length === 0) return [];
  const valid = runs.filter(isValidAutomationRun);
  return valid.slice(-AUTOMATION_MAX_RUN_PILLS);
};

export const dedupeAutomationItems = <T extends { id?: string }>(items: readonly T[]): T[] => {
  const seen = new Set<string>();
  const result: T[] = [];
  for (const item of items) {
    if (!item.id || seen.has(item.id)) continue;
    seen.add(item.id);
    result.push(item);
  }
  return result;
};

export const formatAutomationUsageCount = (value: number): string => {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  if (safe >= 1_000_000) {
    return `${(safe / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (safe >= 100_000) {
    return `${(safe / 10_000).toFixed(1).replace(/\.0$/, "")}万`;
  }
  return Math.round(safe).toLocaleString("zh-CN");
};

export const computeUsageRatio = (used: number, limit: number): number => {
  if (!Number.isFinite(used) || !Number.isFinite(limit) || limit <= 0) return 0;
  return Math.min(1, Math.max(0, used / limit));
};

export const buildNavAriaLabel = (
  item: AutomationNavItem,
  labels: AutomationSidebarLabels,
): string => {
  const parts = [item.label];
  if (item.live) parts.push(labels.runningNowLabel);
  if (item.badge !== undefined) parts.push(String(item.badge));
  else if (item.meta !== undefined) parts.push(String(item.meta));
  return parts.join("，");
};

const countAutomationRuns = (runs: readonly AutomationRunStatus[]) => {
  const counts = { ok: 0, failed: 0, skipped: 0, running: 0 };
  for (const run of runs) counts[run] += 1;
  return counts;
};

export const buildFlowAriaLabel = (
  flow: AutomationWorkflowItem,
  runs: readonly AutomationRunStatus[],
  labels: AutomationSidebarLabels,
): string => {
  if (flow.paused) return `${flow.label}，${labels.pausedLabel}`;
  if (runs.length === 0) return flow.label;
  const counts = countAutomationRuns(runs);
  const parts: [number, string][] = [
    [counts.ok, labels.runOkUnit],
    [counts.failed, labels.runFailedUnit],
    [counts.skipped, labels.runSkippedUnit],
    [counts.running, labels.runRunningUnit],
  ];
  const summary = parts.filter(([n]) => n > 0).map(([n, unit]) => `${n} ${unit}`);
  return `${flow.label}，${labels.lastRunsPrefix}${summary.join("，")}`;
};

export const userInitials = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed) return "自";
  const words = trimmed.split(/\s+/);
  const [first, second] = words;
  if (first && second) return `${first[0] ?? ""}${second[0] ?? ""}`.toUpperCase();
  return trimmed.slice(0, 2);
};
