import type {
  AppDirectoryCategory,
  AppDirectoryItem,
  AppDirectoryLabels,
  AppDirectoryStatusFilter,
} from "./app-directory.types.js";

export const ESSENTIALS_CATEGORY_ID = "essentials";
export const ALL_APPS_CATEGORY_ID = "all";

export const DEFAULT_APP_DIRECTORY_LABELS: AppDirectoryLabels = {
  loading: "正在加载应用集成目录…",
  empty: "暂无可展示的集成应用",
  error: "应用集成目录加载失败",
  retry: "重新加载",
  regionLabel: "应用集成目录",
  windowBarTitle: "应用目录",
  categoriesNavLabel: "应用分类导航",
  defaultTitle: "应用集成",
  defaultSubtitle: "连接团队日常使用的协作、研发与业务工具。",
  learnMoreFallback: "了解更多",
  searchPlaceholder: "搜索应用",
  searchAriaLabel: "搜索集成应用",
  filterButtonLabel: "筛选",
  filterAllLabel: "全部应用",
  filterConnectedLabel: "已连接",
  filterDisconnectedLabel: "未连接",
  verifiedLabel: "官方认证",
  connectLabel: "连接",
  connectingLabel: "连接中…",
  connectedLabel: "已连接",
  disconnectLabel: "断开连接",
  discoverMoreTitle: "发现更多",
  viewAllLabel: "查看全部",
  emptyMatchText: "未找到匹配的应用。",
  clearFilterLabel: "清除筛选",
  connectedCount: (count) => `已连接 ${count} 项`,
  vendorPrefix: (vendor) => `由 ${vendor} 提供`,
  searchResultsHeading: (query) => `“${query}” 的搜索结果`,
  discoverMoreCount: (count) => `+${count} 款应用`,
  connectAria: (name) => `连接 ${name}`,
  disconnectAria: (name) => `断开 ${name} 连接`,
};

export const isSafeLearnMoreUrl = (url?: string): boolean => {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const extractAppInitials = (name: string): string => {
  const clean = name.trim();
  return clean ? clean.slice(0, 2).toUpperCase() : "AP";
};

export const computeCategoryCounts = (
  categories: readonly AppDirectoryCategory[],
  apps: readonly AppDirectoryItem[],
): ReadonlyMap<string, number> => {
  const counts = new Map<string, number>();
  for (const cat of categories) {
    if (cat.id === ALL_APPS_CATEGORY_ID) {
      counts.set(cat.id, apps.length);
    } else if (cat.id === ESSENTIALS_CATEGORY_ID) {
      counts.set(cat.id, apps.filter((app) => Boolean(app.essential)).length);
    } else {
      counts.set(cat.id, apps.filter((app) => app.categories.includes(cat.id)).length);
    }
  }
  return counts;
};

const matchesStatus = (connected: boolean, filter: AppDirectoryStatusFilter): boolean => {
  if (filter === "connected") return connected;
  if (filter === "disconnected") return !connected;
  return true;
};

const matchesCategory = (app: AppDirectoryItem, categoryId: string): boolean => {
  if (categoryId === ALL_APPS_CATEGORY_ID) return true;
  if (categoryId === ESSENTIALS_CATEGORY_ID) return Boolean(app.essential);
  return app.categories.includes(categoryId);
};

export const filterDirectoryApps = (
  apps: readonly AppDirectoryItem[],
  connectedSet: ReadonlySet<string>,
  categoryId: string,
  query: string,
  statusFilter: AppDirectoryStatusFilter,
): readonly AppDirectoryItem[] => {
  const q = query.trim().toLowerCase();
  return apps.filter((app) => {
    if (!matchesStatus(connectedSet.has(app.id), statusFilter)) return false;
    if (q) {
      const hay = `${app.name} ${app.vendor} ${app.description}`.toLowerCase();
      return hay.includes(q);
    }
    return matchesCategory(app, categoryId);
  });
};

export const resolveDiscoverApps = (
  apps: readonly AppDirectoryItem[],
): readonly AppDirectoryItem[] => apps.filter((app) => !app.essential);

export const nextStatusMenuIndex = (key: string, idx: number, total: number): number | null => {
  if (key === "ArrowDown") return (idx + 1) % total;
  if (key === "ArrowUp") return (idx - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
};

export const statusFilterLabel = (
  filter: AppDirectoryStatusFilter,
  labels: AppDirectoryLabels,
): string => {
  if (filter === "connected") return labels.filterConnectedLabel;
  if (filter === "disconnected") return labels.filterDisconnectedLabel;
  return labels.filterAllLabel;
};
