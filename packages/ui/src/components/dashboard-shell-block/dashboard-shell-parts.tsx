"use client";

/**
 * DashboardShellBlock 的内部结构组件：侧边栏、顶栏、KPI 网格与状态筛选条。
 */
import { cn } from "@matt-ui/utils";
import { Activity, PanelLeftClose, PanelLeftOpen, Plus, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "../badge/index.js";
import { Breadcrumb } from "../breadcrumb/index.js";
import { Button } from "../button/index.js";
import { Card, CardContent } from "../card/index.js";
import { CommandMenu } from "../command-menu/index.js";
import { formatShellValue } from "./dashboard-shell-block.model.js";
import type {
  DashboardKpiItem,
  DashboardNavItem,
  DashboardShellBlockLabels,
  DashboardShellVariant,
} from "./dashboard-shell-block.types.js";
import { shellSidebarVariants } from "./dashboard-shell-block.variants.js";

export interface SidebarProps {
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

export const ShellSidebar = (props: SidebarProps) => (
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

export const KpiGrid = ({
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

export interface StatusFilterBarProps {
  sectionTitle: string;
  itemCountText: string;
  filterLabel: string;
  filters: readonly string[];
  statusFilter: string;
  onFilterChange: (next: string) => void;
}

export const StatusFilterBar = (props: StatusFilterBarProps) => (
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

export interface ShellTopBarProps {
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

export const ShellTopBar = (props: ShellTopBarProps) => (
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
