// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * DashboardShellBlock：由侧边栏、CommandMenu、Breadcrumb、KPI Card 与 DataTable 组合的控制台骨架。
 * 业务数据由使用者通过 data 与可选 adapter 提供，非成功态保持侧边栏与顶栏框架可见。
 */

import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CommandMenu } from "@/components/ui/command-menu";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Activity, PanelLeftClose, PanelLeftOpen, Plus, RefreshCw } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useMemo, useState } from "react";

export const shellFrameVariants = cva(
  "flex w-full flex-col overflow-hidden rounded-[24px] border border-solid @2xl:flex-row",
  {
    variants: {
      variant: {
        default: "border-border/80 bg-card shadow-xs dark:border-white/10",
        inset:
          "border-border/80 bg-secondary/45 p-2 shadow-sm dark:border-white/10 dark:bg-background",
        minimal: "border-border/75 bg-background shadow-none dark:border-white/10 dark:bg-card",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export const shellSidebarVariants = cva(
  "flex shrink-0 flex-col gap-3 p-3.5 transition-[width] duration-(--ui-duration-fast)",
  {
    variants: {
      variant: {
        default:
          "border-b border-solid border-border/80 bg-secondary/45 dark:border-white/10 dark:bg-white/[0.025] @2xl:border-r @2xl:border-b-0",
        inset: "bg-transparent",
        minimal:
          "border-b border-solid border-border/75 bg-transparent dark:border-white/10 @2xl:border-r @2xl:border-b-0",
      },
      collapsed: {
        true: "@2xl:w-16",
        false: "@2xl:w-56",
      },
    },
    defaultVariants: {
      variant: "default",
      collapsed: false,
    },
  },
);

export const shellCanvasVariants = cva("flex min-w-0 flex-1 flex-col", {
  variants: {
    variant: {
      default: "",
      inset:
        "overflow-hidden rounded-[18px] border border-solid border-border/80 bg-card shadow-xs dark:border-white/10",
      minimal: "",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});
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
const DEFAULT_DASHBOARD_SHELL_LABELS: DashboardShellBlockLabels = {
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

const formatShellValue = (
  value: string | number,
  formatValue?: (value: number) => string,
): string => {
  if (typeof value === "string") return value;
  return formatValue ? formatValue(value) : defaultNumberFormatter.format(value);
};

const resolveStatusFilters = (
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

const filterShellRows = (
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

const resolveNavLabel = (
  navItems: readonly DashboardNavItem[],
  activeNav: string,
  fallback: string,
): string =>
  navItems.find((item) => item.id === activeNav)?.label ?? navItems[0]?.label ?? fallback;

const hasShellContent = (data: DashboardShellData | undefined, hasChildren: boolean): boolean => {
  if (hasChildren) return true;
  if (!data) return false;
  return (data.kpis?.length ?? 0) > 0 || (data.rows?.length ?? 0) > 0;
};
interface SidebarProps {
  uid: string;
  workspaceName: ReactNode;
  workspaceTier?: ReactNode;
  variant: DashboardShellVariant;
  collapsed: boolean;
  navItems: readonly DashboardNavItem[];
  activeNav: string;
  labels: DashboardShellBlockLabels;
  formatValue?: (value: number) => string;
  onSelectNav: (id: string) => void;
}

const SidebarBrand = ({
  workspaceName,
  workspaceTier,
  collapsed,
}: Pick<SidebarProps, "workspaceName" | "workspaceTier" | "collapsed">) => (
  <div className="flex items-center gap-2.5 px-1.5 py-1">
    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-solid border-border/80 bg-card shadow-xs dark:border-white/10 dark:bg-white/[0.06]">
      <span aria-hidden="true" className="size-2 rounded-full bg-success" />
    </span>
    {!collapsed && (
      <div className="min-w-0">
        <p className="m-0 truncate text-xs font-semibold tracking-[-0.01em] text-foreground">
          {workspaceName}
        </p>
        {workspaceTier !== undefined && (
          <p className="m-0 truncate font-mono text-[10px] text-muted-foreground">
            {workspaceTier}
          </p>
        )}
      </div>
    )}
  </div>
);

const SidebarNavItemButton = ({
  item,
  active,
  collapsed,
  formatValue,
  onSelectNav,
}: {
  item: DashboardNavItem;
  active: boolean;
  collapsed: boolean;
  formatValue?: (value: number) => string;
  onSelectNav: (id: string) => void;
}) => (
  <button
    type="button"
    aria-label={collapsed ? item.label : undefined}
    title={collapsed ? item.label : undefined}
    aria-current={active ? "page" : undefined}
    onClick={() => onSelectNav(item.id)}
    className={cn(
      "flex h-8.5 cursor-pointer items-center gap-2 rounded-xl border border-solid px-2.5 font-sans text-xs font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
      active
        ? "border-border/80 bg-card text-foreground shadow-xs dark:border-white/10 dark:bg-white/[0.07]"
        : "border-transparent bg-transparent text-muted-foreground hover:bg-accent/70 hover:text-foreground",
    )}
  >
    {item.icon ?? <Activity aria-hidden="true" className="size-3.5 shrink-0" />}
    {!collapsed && (
      <>
        <span className="flex-1 truncate text-left">{item.label}</span>
        {item.count !== undefined && (
          <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
            {formatShellValue(item.count, formatValue)}
          </span>
        )}
      </>
    )}
  </button>
);

const ShellSidebar = (props: SidebarProps) => (
  <div
    data-slot="dashboard-sidebar"
    className={shellSidebarVariants({ variant: props.variant, collapsed: props.collapsed })}
  >
    <SidebarBrand
      workspaceName={props.workspaceName}
      workspaceTier={props.workspaceTier}
      collapsed={props.collapsed}
    />
    {!props.collapsed && props.navItems.length > 0 && (
      <CommandMenu
        triggerLabel={props.labels.commandTrigger}
        groups={[
          {
            heading: props.labels.commandHeading,
            items: props.navItems.map(({ id, label }) => ({
              id,
              label,
              onSelect: () => props.onSelectNav(id),
            })),
          },
        ]}
      />
    )}
    {props.navItems.length > 0 && (
      <nav
        data-slot="dashboard-nav"
        aria-label={`${props.labels.sidebarNav} ${props.uid}`}
        className="flex flex-row flex-wrap gap-1 @2xl:flex-col"
      >
        {props.navItems.map((item) => (
          <SidebarNavItemButton
            key={item.id}
            item={item}
            active={props.activeNav === item.id}
            collapsed={props.collapsed}
            formatValue={props.formatValue}
            onSelectNav={props.onSelectNav}
          />
        ))}
      </nav>
    )}
  </div>
);

const KpiGrid = ({
  items,
  compact,
  formatValue,
}: {
  items: readonly DashboardKpiItem[];
  compact: boolean;
  formatValue?: (value: number) => string;
}) => (
  <div
    data-slot="dashboard-kpis"
    className={cn("grid grid-cols-1 @md:grid-cols-3", compact ? "gap-2.5" : "gap-3")}
  >
    {items.map((kpi) => (
      <Card
        key={kpi.id ?? kpi.label}
        className="rounded-2xl border-border/80 bg-card shadow-xs dark:border-white/10"
      >
        <CardContent
          className={cn(
            "flex items-end justify-between gap-2",
            compact ? "px-4 py-3" : "px-4 py-4",
          )}
        >
          <div className="min-w-0">
            <p className="m-0 truncate text-xs text-muted-foreground">{kpi.label}</p>
            <p className="m-0 mt-1 font-mono text-xl font-semibold tracking-tight text-foreground tabular-nums">
              {formatShellValue(kpi.value, formatValue)}
            </p>
          </div>
          {kpi.delta !== undefined && (
            <Badge variant={kpi.tone ?? "secondary"} size="sm">
              {kpi.delta}
            </Badge>
          )}
        </CardContent>
      </Card>
    ))}
  </div>
);

interface StatusFilterBarProps {
  sectionTitle: string;
  itemCountText: string;
  filterLabel: string;
  filters: readonly string[];
  statusFilter: string;
  onFilterChange: (next: string) => void;
}

const StatusFilterBar = (props: StatusFilterBarProps) => (
  <div
    data-slot="dashboard-filter-bar"
    className="flex flex-wrap items-center justify-between gap-2"
  >
    <div className="flex items-center gap-2">
      <p className="m-0 text-xs font-semibold tracking-[-0.01em] text-foreground">
        {props.sectionTitle}
      </p>
      <span className="rounded-full border border-solid border-border/80 bg-secondary/60 px-2 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums dark:border-white/10">
        {props.itemCountText}
      </span>
    </div>
    {props.filters.length > 0 && (
      <fieldset
        aria-label={props.filterLabel}
        className="m-0 inline-flex items-center gap-1 rounded-full border border-solid border-border/80 bg-secondary/45 p-0.5 dark:border-white/10 dark:bg-white/[0.03]"
      >
        {props.filters.map((status) => (
          <button
            key={status}
            type="button"
            aria-pressed={props.statusFilter === status}
            onClick={() => props.onFilterChange(status)}
            className={cn(
              "cursor-pointer rounded-full border-0 px-2.5 py-1 font-sans text-[11px] font-medium transition-colors outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
              props.statusFilter === status
                ? "bg-card text-foreground shadow-xs dark:bg-white/12"
                : "bg-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {status}
          </button>
        ))}
      </fieldset>
    )}
  </div>
);

interface ShellTopBarProps {
  uid: string;
  workspaceLabel: string;
  currentLabel: string;
  collapsed: boolean;
  primaryActionLabel: string;
  labels: DashboardShellBlockLabels;
  refreshing: boolean;
  onToggleCollapse: () => void;
  onPrimaryAction?: () => void;
  onRefresh?: () => void;
}

const ShellTopBar = (props: ShellTopBarProps) => (
  <div
    data-slot="dashboard-topbar"
    className="flex flex-wrap items-center justify-between gap-2 border-b border-solid border-border/80 px-4 py-3 dark:border-white/10"
  >
    <div className="flex items-center gap-2">
      <Button
        size="icon"
        variant="ghost"
        className="size-8 rounded-lg"
        aria-label={props.collapsed ? props.labels.expandSidebar : props.labels.collapseSidebar}
        onClick={props.onToggleCollapse}
      >
        {props.collapsed ? (
          <PanelLeftOpen className="size-4" />
        ) : (
          <PanelLeftClose className="size-4" />
        )}
      </Button>
      <Breadcrumb
        ariaLabel={`${props.labels.breadcrumb} ${props.uid}`}
        items={[{ label: props.workspaceLabel }, { label: props.currentLabel }]}
      />
    </div>
    <div className="flex items-center gap-2">
      {props.onRefresh && (
        <Button
          size="icon"
          variant="ghost"
          className="size-8 rounded-lg"
          aria-label={props.labels.refresh}
          disabled={props.refreshing}
          onClick={props.onRefresh}
        >
          <RefreshCw
            aria-hidden="true"
            className={cn("size-3.5", props.refreshing && "animate-spin")}
          />
        </Button>
      )}
      {props.onPrimaryAction && (
        <Button size="sm" variant="primary" radius="pill" onClick={props.onPrimaryAction}>
          <Plus aria-hidden="true" className="size-3.5" />
          <span>{props.primaryActionLabel}</span>
        </Button>
      )}
    </div>
  </div>
);
const EMPTY_NAV: readonly DashboardNavItem[] = [];

function nativeDivProps<TSource>(props: DashboardShellBlockProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    workspaceName: _workspaceName,
    workspaceTier: _workspaceTier,
    variant: _variant,
    collapsed: _collapsed,
    defaultCollapsed: _defaultCollapsed,
    onCollapsedChange: _onCollapsedChange,
    compact: _compact,
    primaryActionLabel: _primaryActionLabel,
    navItems: _navItems,
    activeNav: _activeNav,
    defaultActiveNav: _defaultActiveNav,
    onNavChange: _onNavChange,
    statusFilter: _statusFilter,
    defaultStatusFilter: _defaultStatusFilter,
    onStatusFilterChange: _onStatusFilterChange,
    formatValue: _formatValue,
    labels: _labels,
    children: _children,
    onPrimaryAction: _onPrimaryAction,
    onRefresh: _onRefresh,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const buildColumns = (
  labels: DashboardShellBlockLabels,
  formatValue?: (value: number) => string,
): DataTableColumn<DashboardShellRow>[] => [
  { id: "service", header: labels.columnService, accessor: (row) => row.service, sortable: true },
  { id: "region", header: labels.columnRegion, accessor: (row) => row.region },
  {
    id: "status",
    header: labels.columnStatus,
    accessor: (row) => row.status,
    cell: (row) => (
      <Badge variant={row.statusTone ?? "secondary"} dot>
        {row.status}
      </Badge>
    ),
  },
  {
    id: "latency",
    header: labels.columnLatency,
    accessor: (row) => formatShellValue(row.latency, formatValue),
    align: "right",
  },
];

interface WorkspaceBodyProps {
  data: DashboardShellData;
  compact: boolean;
  currentLabel: string;
  visibleRows: DashboardShellRow[];
  filters: readonly string[];
  statusFilter: string;
  labels: DashboardShellBlockLabels;
  formatValue?: (value: number) => string;
  onFilterChange: (next: string) => void;
}

const ShellWorkspaceBody = (props: WorkspaceBodyProps) => {
  const columns = useMemo(
    () => buildColumns(props.labels, props.formatValue),
    [props.labels, props.formatValue],
  );
  return (
    <div
      data-slot="dashboard-body"
      className={cn("flex flex-col", props.compact ? "gap-3 p-3.5" : "gap-4 p-4 sm:p-5")}
    >
      {props.data.kpis && props.data.kpis.length > 0 && (
        <KpiGrid items={props.data.kpis} compact={props.compact} formatValue={props.formatValue} />
      )}
      {props.data.rows && props.data.rows.length > 0 && (
        <>
          <StatusFilterBar
            sectionTitle={props.labels.sectionTitle(props.currentLabel)}
            itemCountText={props.labels.itemCount(props.visibleRows.length)}
            filterLabel={props.labels.statusFilterLabel}
            filters={props.filters}
            statusFilter={props.statusFilter}
            onFilterChange={props.onFilterChange}
          />
          <DataTable
            columns={columns}
            data={props.visibleRows}
            getRowId={(r) => r.id}
            searchable={false}
            pageSize={5}
          />
        </>
      )}
    </div>
  );
};

function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const update = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [current, update];
}

function useShellControls(
  props: DashboardShellBlockBaseProps,
  navItems: readonly DashboardNavItem[],
  allFilter: string,
) {
  const firstNav = navItems[0]?.id ?? "";
  const [collapsed, setCollapsed] = useControllable(
    props.collapsed,
    props.defaultCollapsed ?? false,
    props.onCollapsedChange,
  );
  const [rawNav, selectNav] = useControllable(
    props.activeNav,
    props.defaultActiveNav ?? firstNav,
    props.onNavChange,
  );
  const [statusFilter, selectFilter] = useControllable(
    props.statusFilter,
    props.defaultStatusFilter ?? allFilter,
    props.onStatusFilterChange,
  );
  return {
    collapsed,
    activeNav: rawNav || firstNav,
    statusFilter,
    toggleCollapse: () => setCollapsed(!collapsed),
    selectNav,
    selectFilter,
  };
}

function useDashboardShell<TSource>(props: DashboardShellBlockProps<TSource>) {
  const uid = useId();
  const data = useAdaptedData(props);
  const labels = useMemo(
    () => ({ ...DEFAULT_DASHBOARD_SHELL_LABELS, ...props.labels }),
    [props.labels],
  );
  const navItems = props.navItems ?? data?.navItems ?? EMPTY_NAV;
  const controls = useShellControls(props, navItems, labels.allFilter);
  const status = resolveDataStatus(
    props.status,
    !hasShellContent(data, props.children !== undefined),
  );
  const currentLabel = resolveNavLabel(navItems, controls.activeNav, labels.defaultNavLabel);
  const filters = useMemo(
    () => resolveStatusFilters(data, labels.allFilter),
    [data, labels.allFilter],
  );
  const visibleRows = useMemo(
    () =>
      filterShellRows(
        data?.rows ?? [],
        navItems,
        controls.activeNav,
        controls.statusFilter,
        labels.allFilter,
      ),
    [data?.rows, navItems, controls.activeNav, controls.statusFilter, labels.allFilter],
  );
  const workspaceName = props.workspaceName ?? labels.workspaceTitle;
  const workspaceLabel = typeof workspaceName === "string" ? workspaceName : labels.workspaceTitle;
  return {
    uid,
    data,
    labels,
    navItems,
    controls,
    status,
    currentLabel,
    filters,
    visibleRows,
    workspaceName,
    workspaceLabel,
    variant: props.variant ?? "default",
    compact: props.compact ?? false,
  };
}

type ShellState = ReturnType<typeof useDashboardShell>;

const ShellCanvas = ({
  props,
  state,
}: {
  props: DashboardShellBlockBaseProps;
  state: ShellState;
}) => (
  <div data-slot="dashboard-canvas" className={shellCanvasVariants({ variant: state.variant })}>
    <ShellTopBar
      uid={state.uid}
      workspaceLabel={state.workspaceLabel}
      currentLabel={state.currentLabel}
      collapsed={state.controls.collapsed}
      primaryActionLabel={props.primaryActionLabel ?? state.labels.primaryAction}
      labels={state.labels}
      refreshing={state.status === "loading"}
      onToggleCollapse={state.controls.toggleCollapse}
      onPrimaryAction={props.onPrimaryAction}
      onRefresh={props.onRefresh}
    />
    <DataState
      status={state.status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={state.labels}
      className="m-4"
    >
      {props.children ??
        (state.data && (
          <ShellWorkspaceBody
            data={state.data}
            compact={state.compact}
            currentLabel={state.currentLabel}
            visibleRows={state.visibleRows}
            filters={state.filters}
            statusFilter={state.controls.statusFilter}
            labels={state.labels}
            formatValue={props.formatValue}
            onFilterChange={state.controls.selectFilter}
          />
        ))}
    </DataState>
  </div>
);

export function DashboardShellBlock<TSource = DashboardShellData>(
  props: DashboardShellBlockProps<TSource>,
) {
  const s = useDashboardShell(props);

  return (
    <div
      data-slot="dashboard-shell-block"
      data-variant={s.variant}
      data-status={s.status}
      aria-busy={s.status === "loading" || undefined}
      className={cn("@container w-full", props.className)}
      {...nativeDivProps(props)}
    >
      <div data-slot="dashboard-frame" className={shellFrameVariants({ variant: s.variant })}>
        <ShellSidebar
          uid={s.uid}
          workspaceName={s.workspaceName}
          workspaceTier={props.workspaceTier}
          variant={s.variant}
          collapsed={s.controls.collapsed}
          navItems={s.navItems}
          activeNav={s.controls.activeNav}
          labels={s.labels}
          formatValue={props.formatValue}
          onSelectNav={s.controls.selectNav}
        />
        <ShellCanvas props={props} state={s} />
      </div>
    </div>
  );
}
