"use client";

/**
 * DashboardShellBlock：由侧边栏、CommandMenu、Breadcrumb、KPI Card 与 DataTable 组合的控制台骨架。
 * 业务数据由使用者通过 data 与可选 adapter 提供，非成功态保持侧边栏与顶栏框架可见。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { Badge } from "../badge/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { DataTable, type DataTableColumn } from "../data-table/index.js";
import {
  DEFAULT_DASHBOARD_SHELL_LABELS,
  filterShellRows,
  formatShellValue,
  hasShellContent,
  resolveNavLabel,
  resolveStatusFilters,
} from "./dashboard-shell-block.model.js";
import type {
  DashboardNavItem,
  DashboardShellBlockBaseProps,
  DashboardShellBlockLabels,
  DashboardShellBlockProps,
  DashboardShellData,
  DashboardShellRow,
} from "./dashboard-shell-block.types.js";
import { shellCanvasVariants, shellFrameVariants } from "./dashboard-shell-block.variants.js";
import { KpiGrid, ShellSidebar, ShellTopBar, StatusFilterBar } from "./dashboard-shell-parts.js";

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
