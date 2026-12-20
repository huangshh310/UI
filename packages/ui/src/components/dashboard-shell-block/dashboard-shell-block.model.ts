/**
 * DashboardShellBlock 的纯数据计算、默认文案与格式化工具。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  DashboardNavItem,
  DashboardShellBlockLabels,
  DashboardShellData,
  DashboardShellRow,
} from "./dashboard-shell-block.types.js";

export const DEFAULT_DASHBOARD_SHELL_LABELS: DashboardShellBlockLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  workspaceTitle: "控制台",
  sidebarNav: "控制台导航",
  breadcrumb: "控制台路径",
  expandSidebar: "展开侧边栏",
  collapseSidebar: "折叠侧边栏",
  commandTrigger: "快速跳转…",
  commandHeading: "控制台",
  primaryAction: "新建",
  refresh: "刷新",
  defaultNavLabel: "概览",
  sectionTitle: (navLabel) => `${navLabel} · 服务实例`,
  itemCount: (count) => `${count} 项`,
  statusFilterLabel: "服务状态筛选",
  allFilter: "全部",
  columnService: "服务",
  columnRegion: "节点",
  columnStatus: "状态",
  columnLatency: "延迟",
};

const defaultNumberFormatter = new Intl.NumberFormat();

export const formatShellValue = (
  value: string | number,
  formatValue?: (value: number) => string,
): string => {
  if (typeof value === "string") return value;
  return formatValue ? formatValue(value) : defaultNumberFormatter.format(value);
};

export const resolveStatusFilters = (
  data: DashboardShellData | undefined,
  allFilter: string,
): string[] => {
  if (data?.statusFilters && data.statusFilters.length > 0) {
    return [...data.statusFilters];
  }
  const seen = new Set<string>();
  for (const row of data?.rows ?? []) {
    if (row.status) seen.add(row.status);
  }
  return seen.size > 0 ? [allFilter, ...seen] : [];
};

export const filterShellRows = (
  rows: readonly DashboardShellRow[],
  navItems: readonly DashboardNavItem[],
  activeNav: string,
  statusFilter: string,
  allFilter: string,
): DashboardShellRow[] => {
  const currentNav = navItems.find((item) => item.id === activeNav);
  const matchAllNav = !activeNav || currentNav?.matchAll === true;
  return rows.filter((row) => {
    const navMatch = matchAllNav || !row.group || row.group === activeNav;
    const statusMatch = !statusFilter || statusFilter === allFilter || row.status === statusFilter;
    return navMatch && statusMatch;
  });
};

export const resolveNavLabel = (
  navItems: readonly DashboardNavItem[],
  activeNav: string,
  fallback: string,
): string =>
  navItems.find((item) => item.id === activeNav)?.label ?? navItems[0]?.label ?? fallback;

export const hasShellContent = (
  data: DashboardShellData | undefined,
  hasChildren: boolean,
): boolean => {
  if (hasChildren) return true;
  if (!data) return false;
  return (data.kpis?.length ?? 0) > 0 || (data.rows?.length ?? 0) > 0;
};
