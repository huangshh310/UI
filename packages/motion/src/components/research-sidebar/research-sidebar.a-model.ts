import type {
  ResearchHistoryItem,
  ResearchNavItem,
  ResearchSidebarLabels,
} from "./research-sidebar.types.js";

export const RSB_PRIMARY_MARK: readonly number[] = [1, 1, 1, 1, 0, 1, 1, 1, 1];
export const RSB_AGENT_MARK: readonly number[] = [1, 0, 1, 0, 1, 0, 1, 1, 1];

export const DEFAULT_RESEARCH_SIDEBAR_LABELS: ResearchSidebarLabels = {
  loading: "正在加载研究工作台导航…",
  empty: "暂无研究导航数据",
  error: "研究导航加载失败",
  retry: "重试",
  sidebarLabel: "研究侧边导航",
  primaryNavLabel: "主导航",
  notebookRegionLabel: "当前课题",
  historyRegionLabel: "最近研究",
  collapseLabel: "收起侧边栏",
  expandLabel: "展开侧边栏",
  searchLabel: "搜索资料与研究",
  allResearchLabel: "查看全部研究记录",
  sourcesUnit: (count) => `${count.toLocaleString("zh-CN")} 个资料源`,
  deepResearchLabel: "深度研究",
};

const filterUniqueWithSet = <T extends { id?: string }>(
  items: readonly T[],
  seen: Set<string>,
): T[] => {
  const out: T[] = [];
  for (const item of items) {
    if (!item.id || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
};

export const dedupeResearchAll = (
  nav: readonly ResearchNavItem[],
  notebookItems: readonly ResearchNavItem[],
  historyItems: readonly ResearchHistoryItem[],
) => {
  const seen = new Set<string>();
  return {
    navItems: filterUniqueWithSet(nav, seen),
    notebookItems: filterUniqueWithSet(notebookItems, seen),
    historyItems: filterUniqueWithSet(historyItems, seen),
  };
};

export const researchUserInitials = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed) return "研";
  const parts = trimmed.split(/\s+/);
  const [first, second] = parts;
  if (first && second) return `${first[0] ?? ""}${second[0] ?? ""}`.toUpperCase();
  return trimmed.slice(0, 2);
};
