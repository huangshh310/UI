import type {
  AgentOpsActivitySummary,
  AgentOpsHourBucket,
  AgentOpsMarkTone,
  AgentOpsNavItem,
  AgentOpsPinnedAgent,
  AgentOpsSidebarTextLabels,
} from "./agent-ops-sidebar.types.js";

export const DEFAULT_AGENT_OPS_LABELS: AgentOpsSidebarTextLabels = {
  loading: "正在加载智能体运维侧边栏…",
  empty: "暂无可用的导航或智能体数据",
  error: "智能体运维数据加载失败",
  retry: "重新加载",
  sidebarLabel: "智能体运维导航",
  primaryNavLabel: "主导航",
  collapseLabel: "收起侧边栏",
  expandLabel: "展开侧边栏",
  pinnedGroupLabel: "置顶智能体",
  filterAgentsLabel: "筛选置顶智能体",
  activityGroupLabel: "过去 24 小时",
  histogramLabel: "24 小时运行分布，使用左右方向键查看各时段详情",
  nowSuffix: "当前",
  withRetriesLabel: "含自动重试",
  noRetriesLabel: "无重试",
  pausedLabel: "已暂停",
  runsUnit: "次运行",
  retriesUnit: "次重试",
  settingsLabel: "工作区设置",
  toggleAgentLabel: (name, enabled) => `${enabled ? "暂停" : "启用"}${name}`,
};

export const DEFAULT_MARK_PATTERNS: readonly (readonly number[])[] = [
  [0, 2, 4, 6, 7, 8],
  [3, 4, 5, 6, 7, 8],
  [0, 1, 3, 4, 7, 8],
  [1, 2, 4, 5, 6, 8],
];

export const DEFAULT_MARK_TONES: readonly AgentOpsMarkTone[] = [
  "blue",
  "teal",
  "purple",
  "amber",
  "green",
];

export const isSafeOpsAvatarUrl = (url?: string): boolean => {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

export const extractOpsInitials = (name: string): string => {
  const clean = name.trim();
  if (!clean) return "?";
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
};

export const resolveMarkCells = (
  pattern: readonly number[] | undefined,
  index: number,
): Set<number> =>
  new Set(
    pattern ?? DEFAULT_MARK_PATTERNS[index % DEFAULT_MARK_PATTERNS.length] ?? [0, 2, 4, 6, 7, 8],
  );

export const resolveMarkTone = (
  tone: AgentOpsMarkTone | undefined,
  index: number,
): AgentOpsMarkTone => tone ?? DEFAULT_MARK_TONES[index % DEFAULT_MARK_TONES.length] ?? "blue";

export const formatHourRange = (hour: number): string => {
  const start = String(((hour % 24) + 24) % 24).padStart(2, "0");
  const end = String((((hour + 1) % 24) + 24) % 24).padStart(2, "0");
  return `${start}:00–${end}:00`;
};

export interface NormalizedActivityMetrics {
  buckets: readonly AgentOpsHourBucket[];
  maxRuns: number;
  totalRuns: number;
  retryCount: number;
}

export const computeActivityMetrics = (
  activity: AgentOpsActivitySummary,
  extraRuns: number,
): NormalizedActivityMetrics => {
  const buckets = activity.buckets.map((bucket) =>
    bucket.isCurrent && extraRuns > 0 ? { ...bucket, runs: bucket.runs + extraRuns } : bucket,
  );
  const maxRuns = Math.max(1, ...buckets.map((b) => b.runs));
  const summedRuns = buckets.reduce((acc, b) => acc + b.runs, 0);
  const totalRuns = (activity.totalRuns ?? summedRuns) + extraRuns;
  const retryCount = activity.retryCount ?? buckets.filter((b) => b.hasRetry).length;
  return { buckets, maxRuns, totalRuns, retryCount };
};

export const resolveDefaultActiveId = (
  navItems: readonly AgentOpsNavItem[],
  pinnedAgents: readonly AgentOpsPinnedAgent[],
): string => {
  const firstAgent = pinnedAgents[0];
  if (firstAgent) return firstAgent.id;
  const firstSelectableNav = navItems.find((item) => item.selectable ?? !item.shortcut);
  return firstSelectableNav?.id ?? "";
};

export const computeTooltipLeftPercent = (index: number, count: number): number => {
  if (count <= 0) return 50;
  return ((index + 0.5) / count) * 100;
};

export const nextHistogramBarIndex = (
  key: string,
  current: number,
  total: number,
): number | null => {
  if (key === "ArrowLeft") return Math.max(0, current - 1);
  if (key === "ArrowRight") return Math.min(total - 1, current + 1);
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
};

export const formatBarAriaLabel = (
  bucket: AgentOpsHourBucket,
  labels: AgentOpsSidebarTextLabels,
): string => {
  const rangeLabel = bucket.label ?? formatHourRange(bucket.hour);
  const retryText = bucket.hasRetry ? labels.withRetriesLabel : labels.noRetriesLabel;
  return `${rangeLabel}，${bucket.runs} ${labels.runsUnit}，${retryText}`;
};
