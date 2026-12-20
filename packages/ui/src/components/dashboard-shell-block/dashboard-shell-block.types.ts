/**
 * DashboardShellBlock 的公开类型定义：数据模型、文案、事件与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type DashboardShellVariant = "default" | "inset" | "minimal";

export type DashboardShellTone = "success" | "secondary" | "warning" | "destructive";

export interface DashboardNavItem {
  id: string;
  label: string;
  count?: string | number;
  icon?: ReactNode;
  /** 为 true 时展示全部行，不按 group 过滤 */
  matchAll?: boolean;
}

export interface DashboardKpiItem {
  id?: string;
  label: string;
  value: string | number;
  delta?: string;
  tone?: DashboardShellTone;
}

export interface DashboardShellRow {
  id: string;
  service: string;
  region: string;
  status: string;
  statusTone?: DashboardShellTone;
  latency: string | number;
  group?: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface DashboardShellData {
  navItems?: readonly DashboardNavItem[];
  kpis?: readonly DashboardKpiItem[];
  rows?: readonly DashboardShellRow[];
  statusFilters?: readonly string[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface DashboardShellBlockLabels extends DataStateLabels {
  workspaceTitle: string;
  sidebarNav: string;
  breadcrumb: string;
  expandSidebar: string;
  collapseSidebar: string;
  commandTrigger: string;
  commandHeading: string;
  primaryAction: string;
  refresh: string;
  defaultNavLabel: string;
  sectionTitle: (navLabel: string) => string;
  itemCount: (count: number) => string;
  statusFilterLabel: string;
  allFilter: string;
  columnService: string;
  columnRegion: string;
  columnStatus: string;
  columnLatency: string;
}

export interface DashboardShellBlockBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 工作区名称；省略时使用 labels.workspaceTitle */
  workspaceName?: ReactNode;
  /** 工作区环境或套餐标识，显示在侧边栏标题下方 */
  workspaceTier?: ReactNode;
  /** 视觉布局变体：标准发丝框架、内嵌画布或极简无底色侧栏 */
  variant?: DashboardShellVariant;
  /** 受控的侧边栏折叠状态 */
  collapsed?: boolean;
  /** 非受控的初始侧边栏折叠状态 */
  defaultCollapsed?: boolean;
  /** 侧边栏折叠状态变更回调 */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** 紧凑内边距密度 */
  compact?: boolean;
  /** 顶栏主操作按钮文案；省略时取 labels.primaryAction */
  primaryActionLabel?: string;
  /** 框架级侧边导航项；优先于 data.navItems，非成功态也可保持可见 */
  navItems?: readonly DashboardNavItem[];
  /** 受控当前导航项 ID */
  activeNav?: string;
  /** 非受控初始导航项 ID */
  defaultActiveNav?: string;
  /** 切换侧边导航分组时的回调 */
  onNavChange?: (navId: string) => void;
  /** 受控当前状态筛选值 */
  statusFilter?: string;
  /** 非受控初始状态筛选值 */
  defaultStatusFilter?: string;
  /** 切换状态筛选时的回调 */
  onStatusFilterChange?: (status: string) => void;
  /** 自定义数值格式化（KPI 数值、计数与数字型延迟） */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<DashboardShellBlockLabels>;
  /** 自定义主工作区内容（传入后替换默认 KPI 与实例表） */
  children?: ReactNode;
  /** 点击顶栏主操作按钮的回调；未提供时不渲染该按钮 */
  onPrimaryAction?: () => void;
  /** 点击顶栏刷新按钮的回调；未提供时不渲染刷新按钮 */
  onRefresh?: () => void;
}

export type DashboardShellBlockProps<TSource = DashboardShellData> = DashboardShellBlockBaseProps &
  DataSourceProps<DashboardShellData, TSource>;
