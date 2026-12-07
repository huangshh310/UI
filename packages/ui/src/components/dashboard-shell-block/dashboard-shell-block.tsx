"use client";

/**
 * DashboardShellBlock：由侧边栏、CommandMenu、Breadcrumb、KPI Card 与 DataTable 组合的控制台骨架。
 */
import { cn } from "@matt-ui/utils";
import { useId, useState } from "react";
import { Badge } from "../badge/index.js";
import { DataTable, type DataTableColumn } from "../data-table/index.js";
import {
  DASHBOARD_NAV_ITEMS,
  KpiGrid,
  ShellSidebar,
  ShellTopBar,
  StatusFilterBar,
} from "./dashboard-shell-parts.js";
import type { DashboardShellBlockProps } from "./dashboard-shell-block.types.js";
import {
  DASHBOARD_DEFAULT_KPIS,
  DASHBOARD_DEFAULT_ROWS,
  shellCanvasVariants,
  shellFrameVariants,
  type DeployRow,
} from "./dashboard-shell-block.variants.js";

const COLUMNS: DataTableColumn<DeployRow>[] = [
  { id: "service", header: "服务", accessor: (row) => row.service, sortable: true },
  { id: "region", header: "节点", accessor: (row) => row.region },
  {
    id: "status",
    header: "状态",
    accessor: (row) => row.status,
    cell: (row) => (
      <Badge variant={row.status === "健康" ? "success" : "secondary"} dot>
        {row.status}
      </Badge>
    ),
  },
  { id: "latency", header: "P95", accessor: (row) => row.latency, align: "right" },
];

const resolveShellConfig = (props: DashboardShellBlockProps) => ({
  workspaceName: props.workspaceName ?? "matt-ui Cloud",
  workspaceTier: props.workspaceTier ?? "Production",
  variant: props.variant ?? "default",
  defaultCollapsed: props.defaultCollapsed ?? false,
  compact: props.compact ?? false,
  primaryActionLabel: props.primaryActionLabel ?? "新建发布",
  navItems: props.navItems ?? DASHBOARD_NAV_ITEMS,
  kpis: props.kpis ?? DASHBOARD_DEFAULT_KPIS,
});

const filterRows = (activeNav: string, status: string) =>
  DASHBOARD_DEFAULT_ROWS.filter(
    (row) =>
      (activeNav === "overview" || row.group === activeNav) &&
      (status === "全部" || row.status === status),
  );

const ShellWorkspaceBody = ({
  kpis,
  compact,
  currentLabel,
  visibleRows,
  statusFilter,
  onFilterChange,
}: {
  kpis: DashboardShellBlockProps["kpis"];
  compact: boolean;
  currentLabel: string;
  visibleRows: DeployRow[];
  statusFilter: string;
  onFilterChange: (next: string) => void;
}) => (
  <div className={cn("flex flex-col", compact ? "gap-3 p-3.5" : "gap-4 p-4 sm:p-5")}>
    <KpiGrid items={kpis ?? DASHBOARD_DEFAULT_KPIS} compact={compact} />
    <StatusFilterBar
      sectionTitle={`${currentLabel} · 服务实例`}
      rowCount={visibleRows.length}
      statusFilter={statusFilter}
      onFilterChange={onFilterChange}
    />
    <DataTable
      columns={COLUMNS}
      data={visibleRows}
      getRowId={(r) => r.id}
      searchable={false}
      pageSize={5}
    />
  </div>
);

const resolveNavLabel = (navItems: DashboardShellBlockProps["navItems"], activeNav: string) =>
  (navItems ?? DASHBOARD_NAV_ITEMS).find((item) => item.id === activeNav)?.label ??
  (navItems ?? DASHBOARD_NAV_ITEMS)[0]?.label ??
  "运行概览";

const useShellState = (props: DashboardShellBlockProps) => {
  const uid = useId();
  const cfg = resolveShellConfig(props);
  const [collapsed, setCollapsed] = useState(cfg.defaultCollapsed);
  const [innerNav, setInnerNav] = useState(cfg.navItems[0]?.id ?? "overview");
  const [statusFilter, setStatusFilter] = useState("全部");
  const activeNav = props.activeNav ?? innerNav;
  const currentLabel = resolveNavLabel(cfg.navItems, activeNav);
  const selectNav = (id: string) => {
    if (props.activeNav === undefined) setInnerNav(id);
    props.onNavChange?.(id);
  };
  return {
    uid,
    cfg,
    collapsed,
    toggleCollapse: () => setCollapsed((c) => !c),
    activeNav,
    currentLabel,
    statusFilter,
    setStatusFilter,
    selectNav,
  };
};

export const DashboardShellBlock = (props: DashboardShellBlockProps) => {
  const s = useShellState(props);

  return (
    <div
      data-slot="dashboard-shell-block"
      data-variant={s.cfg.variant}
      className={cn("@container w-full", props.className)}
    >
      <div className={shellFrameVariants({ variant: s.cfg.variant })}>
        <ShellSidebar
          uid={s.uid}
          workspaceName={s.cfg.workspaceName}
          workspaceTier={s.cfg.workspaceTier}
          variant={s.cfg.variant}
          collapsed={s.collapsed}
          navItems={s.cfg.navItems}
          activeNav={s.activeNav}
          onSelectNav={s.selectNav}
        />
        <div className={shellCanvasVariants({ variant: s.cfg.variant })}>
          <ShellTopBar
            uid={s.uid}
            workspaceName={s.cfg.workspaceName}
            currentLabel={s.currentLabel}
            collapsed={s.collapsed}
            primaryActionLabel={s.cfg.primaryActionLabel}
            onToggleCollapse={s.toggleCollapse}
            onPrimaryAction={props.onPrimaryAction}
          />
          {props.children ?? (
            <ShellWorkspaceBody
              kpis={s.cfg.kpis}
              compact={s.cfg.compact}
              currentLabel={s.currentLabel}
              visibleRows={filterRows(s.activeNav, s.statusFilter)}
              statusFilter={s.statusFilter}
              onFilterChange={s.setStatusFilter}
            />
          )}
        </div>
      </div>
    </div>
  );
};
