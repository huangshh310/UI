// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  Activity,
  ChevronsUpDown,
  Home,
  LayoutGrid,
  PanelLeft,
  Plug,
  Plus,
  Search,
  Settings,
  Workflow,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import {
  isValidElement,
  type ComponentProps,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";

export const automationRootClass = (
  collapsed: boolean,
  surface: AutomationSidebarSurface,
  className?: string,
): string =>
  cn(
    "relative flex h-full shrink-0 flex-col gap-3 overflow-hidden rounded-xl bg-sidebar px-2 pt-3 pb-2 text-[13px] leading-5 text-foreground antialiased",
    "transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
    collapsed ? "w-14" : "w-[272px]",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
    className,
  );

export const automationIconBtnClass = (size: "sm" | "md" | "lg", elevated = false): string =>
  cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[7px] border-0 text-muted-foreground transition-colors duration-150",
    "hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    size === "sm" && "size-6 rounded-md",
    size === "md" && "size-7",
    size === "lg" && "size-8",
    elevated
      ? "bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)] hover:bg-card"
      : "bg-transparent",
  );

export const automationCreateBtnClass = (collapsed: boolean): string =>
  cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border-0 bg-primary font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-opacity duration-150",
    "hover:opacity-92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    collapsed ? "mx-auto size-8 p-0" : "h-8 min-w-0 flex-1 gap-1.5 px-2.5 text-[13px]",
  );

export const automationNavRowClass = (active: boolean, collapsed: boolean): string =>
  cn(
    "group relative flex cursor-pointer items-center rounded-lg border-0 text-[13px] leading-5 transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
    collapsed ? "mx-auto size-8 justify-center p-0" : "h-8 w-full gap-2.5 pr-1.5 pl-2 text-left",
    active
      ? "bg-accent font-medium text-foreground"
      : "bg-transparent text-foreground hover:bg-accent/70",
  );

export const automationFlowRowClass = (active: boolean, collapsed: boolean): string =>
  cn(
    "group relative flex cursor-pointer items-center rounded-lg border-0 text-[13px] leading-5 transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
    collapsed ? "mx-auto size-8 justify-center p-0" : "h-8 w-full gap-2 px-1.5 text-left",
    active
      ? "bg-accent font-medium text-foreground"
      : "bg-transparent text-foreground hover:bg-accent/70",
  );

export const automationBadgeClass = (): string =>
  "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-info-soft px-1.5 text-xs leading-none font-medium text-info tabular-nums";

export const automationAppTileClass = (index: number, collapsed: boolean): string =>
  cn(
    "inline-flex size-5 shrink-0 items-center justify-center rounded-[6px] bg-card shadow-[0_0_0_1.5px_var(--ui-sidebar),0_0_0_2px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]",
    index === 0 ? "relative z-10" : "relative z-0 -ml-2",
    index > 0 && collapsed && "hidden",
  );

export const automationRunPillClass = (
  status: AutomationRunStatus,
  reducedMotion: boolean,
): string => {
  if (status === "failed") return "block h-3 w-[3px] shrink-0 rounded-[1.5px] bg-palette-pink";
  if (status === "skipped") return "block h-1.5 w-[3px] shrink-0 rounded-[1.5px] bg-foreground/20";
  if (status === "running") {
    return cn(
      "block h-3 w-[3px] shrink-0 rounded-[1.5px] bg-palette-blue",
      !reducedMotion && "animate-pulse",
    );
  }
  return "block h-3 w-[3px] shrink-0 rounded-[1.5px] bg-palette-blue";
};

export const automationUsageCardClass = (surface: AutomationSidebarSurface): string =>
  cn(
    "flex flex-col gap-2 rounded-[10px] bg-card px-3 pt-2.5 pb-3",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
  );
export type AutomationSidebarSurface = "clean" | "classic";

export type AutomationRunStatus = "ok" | "failed" | "skipped" | "running";

export type AutomationAppTone =
  "mail" | "crm" | "billing" | "chat" | "docs" | "calendar" | "sheet" | "webhook" | "code" | "db";

export type AutomationNavIcon = "home" | "workflows" | "runs" | "connections" | "templates";

export interface AutomationWorkspace {
  name: string;
  logo?: ReactNode;
  plan?: string;
  onSwitch?: () => void;
}

export interface AutomationCreateAction {
  label: string;
  onClick?: () => void;
}

export interface AutomationNavItem {
  id: string;
  label: string;
  icon?: AutomationNavIcon | ReactNode;
  meta?: number | string;
  badge?: number | string;
  live?: boolean;
}

export interface AutomationAppTile {
  id: string;
  label: string;
  tone?: AutomationAppTone;
  icon?: ReactNode;
}

export interface AutomationWorkflowItem {
  id: string;
  label: string;
  apps?: readonly AutomationAppTile[];
  agent?: boolean;
  markPattern?: readonly number[];
  runs?: readonly string[];
  paused?: boolean;
}

export interface AutomationFlowsGroup {
  label?: string;
  items: readonly AutomationWorkflowItem[];
  onAdd?: () => void;
}

export interface AutomationUsageMeter {
  label: string;
  used: number;
  limit: number;
  detail?: string;
  action?: {
    label: string;
    onClick?: () => void;
  };
}

export interface AutomationUser {
  name: string;
  detail?: string;
  avatar?: string;
  onSettings?: () => void;
}

export interface AutomationActiveMeta {
  kind: "nav" | "flow";
  label: string;
}

export interface AutomationSidebarData {
  workspace: AutomationWorkspace;
  create?: AutomationCreateAction;
  nav: readonly AutomationNavItem[];
  flows?: AutomationFlowsGroup;
  usage?: AutomationUsageMeter;
  user?: AutomationUser;
}

export interface AutomationSidebarLabels extends DataStateLabels {
  sidebarLabel: string;
  primaryNavLabel: string;
  collapseLabel: string;
  expandLabel: string;
  searchLabel: string;
  flowsGroupLabel: string;
  addFlowLabel: string;
  runningNowLabel: string;
  pausedLabel: string;
  lastRunsPrefix: string;
  runOkUnit: string;
  runFailedUnit: string;
  runSkippedUnit: string;
  runRunningUnit: string;
  settingsLabel: string;
  workspaceSwitchLabel: string;
}

export interface AutomationSidebarBaseProps
  extends Omit<ComponentProps<"aside">, "onSelect">, DataStatusProps {
  surface?: AutomationSidebarSurface;
  workspace?: AutomationWorkspace;
  create?: AutomationCreateAction;
  onSearch?: () => void;
  nav?: readonly AutomationNavItem[];
  flows?: AutomationFlowsGroup;
  usage?: AutomationUsageMeter;
  user?: AutomationUser;
  current?: string;
  defaultCurrent?: string;
  onSelect?: (id: string, meta: AutomationActiveMeta) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  label?: string;
  labels?: Partial<AutomationSidebarLabels>;
}

export type AutomationSidebarProps<TSource = AutomationSidebarData> = AutomationSidebarBaseProps &
  DataSourceProps<AutomationSidebarData, TSource>;
const AUTOMATION_USAGE_HIGH_RATIO = 0.9;
const AUTOMATION_MAX_RUN_PILLS = 8;

const DEFAULT_AUTOMATION_MARK: readonly number[] = [1, 0, 1, 0, 1, 0, 1, 1, 0];

const DEFAULT_AUTOMATION_SIDEBAR_LABELS: AutomationSidebarLabels = {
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

const isValidAutomationRun = (value: string): value is AutomationRunStatus =>
  VALID_RUN_STATUSES.has(value);

const sanitizeAutomationRuns = (runs?: readonly string[]): AutomationRunStatus[] => {
  if (!runs || runs.length === 0) return [];
  const valid = runs.filter(isValidAutomationRun);
  return valid.slice(-AUTOMATION_MAX_RUN_PILLS);
};

const dedupeAutomationItems = <T extends { id?: string }>(items: readonly T[]): T[] => {
  const seen = new Set<string>();
  const result: T[] = [];
  for (const item of items) {
    if (!item.id || seen.has(item.id)) continue;
    seen.add(item.id);
    result.push(item);
  }
  return result;
};

const formatAutomationUsageCount = (value: number): string => {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  if (safe >= 1_000_000) {
    return `${(safe / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (safe >= 100_000) {
    return `${(safe / 10_000).toFixed(1).replace(/\.0$/, "")}万`;
  }
  return Math.round(safe).toLocaleString("zh-CN");
};

const computeUsageRatio = (used: number, limit: number): number => {
  if (!Number.isFinite(used) || !Number.isFinite(limit) || limit <= 0) return 0;
  return Math.min(1, Math.max(0, used / limit));
};

const buildNavAriaLabel = (item: AutomationNavItem, labels: AutomationSidebarLabels): string => {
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

const buildFlowAriaLabel = (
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

const userInitials = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed) return "自";
  const words = trimmed.split(/\s+/);
  const [first, second] = words;
  if (first && second) return `${first[0] ?? ""}${second[0] ?? ""}`.toUpperCase();
  return trimmed.slice(0, 2);
};
function AutomationWorkspaceLogo({ logo }: { logo?: ReactNode }) {
  if (logo) return <>{logo}</>;
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="4.5" height="4.5" rx="1.2" fill="currentColor" />
      <rect x="8" y="1.5" width="4.5" height="4.5" rx="1.2" fill="currentColor" opacity="0.55" />
      <rect x="1.5" y="8" width="4.5" height="4.5" rx="1.2" fill="currentColor" opacity="0.55" />
      <rect x="8" y="8" width="4.5" height="4.5" rx="1.2" fill="currentColor" />
    </svg>
  );
}

function AutomationNavGlyph({ icon }: { icon?: AutomationNavIcon | ReactNode }) {
  if (isValidElement(icon)) return icon;
  const props = { size: 16, strokeWidth: 1.6, "aria-hidden": true as const };
  if (icon === "workflows") return <Workflow {...props} />;
  if (icon === "runs") return <Activity {...props} />;
  if (icon === "connections") return <Plug {...props} />;
  if (icon === "templates") return <LayoutGrid {...props} />;
  return <Home {...props} />;
}

function MailAppGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <rect x="1.2" y="2.4" width="9.6" height="7.2" rx="1.5" className="fill-palette-red/18" />
      <path
        d="M1.8 3.2L6 6.4L10.2 3.2"
        stroke="var(--ui-palette-red)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CrmAppGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <circle cx="6" cy="6" r="2.2" fill="var(--ui-palette-orange)" />
      <circle cx="9.6" cy="2.8" r="1.4" fill="var(--ui-palette-amber)" />
      <circle cx="2.6" cy="9.2" r="1.4" fill="var(--ui-palette-orange)" />
      <path
        d="M7.5 4.6L8.7 3.6M4.5 7.4L3.5 8.3"
        stroke="var(--ui-palette-orange)"
        strokeWidth="1.1"
      />
    </svg>
  );
}

function BillingAppGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="9" height="9" rx="2.2" fill="var(--ui-palette-purple)" />
      <path d="M4 5H8M4 7.3H6.8" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function ChatAppGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <circle cx="4" cy="4" r="1.7" fill="var(--ui-palette-cyan)" />
      <circle cx="8" cy="4" r="1.7" fill="var(--ui-palette-green)" />
      <circle cx="4" cy="8" r="1.7" fill="var(--ui-palette-pink)" />
      <circle cx="8" cy="8" r="1.7" fill="var(--ui-palette-amber)" />
    </svg>
  );
}

function DocsAppGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <rect x="2" y="1.5" width="8" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path
        d="M4 4.5H8M4 6.8H8M4 9H6.2"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SecondaryAppGlyph({ tone }: { tone: AutomationAppTone }) {
  if (tone === "calendar") {
    return (
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <rect
          x="1.6"
          y="2.2"
          width="8.8"
          height="8"
          rx="1.6"
          fill="var(--ui-palette-blue)"
          opacity="0.2"
        />
        <path d="M1.6 4.6H10.4" stroke="var(--ui-palette-blue)" strokeWidth="1.4" />
        <rect x="3.5" y="6.2" width="2" height="2" rx="0.5" fill="var(--ui-palette-blue)" />
      </svg>
    );
  }
  if (tone === "sheet") {
    return (
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <rect x="1.8" y="1.8" width="8.4" height="8.4" rx="1.8" fill="var(--ui-palette-green)" />
        <path d="M4 5H8M4 7.4H8M6 3.5V8.5" stroke="#fff" strokeWidth="1.1" />
      </svg>
    );
  }
  const color =
    tone === "code"
      ? "var(--ui-palette-teal)"
      : tone === "db"
        ? "var(--ui-palette-cyan)"
        : "var(--ui-palette-blue)";
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <circle cx="6" cy="6" r="4" fill={color} opacity="0.22" />
      <circle cx="6" cy="6" r="2" fill={color} />
    </svg>
  );
}

function AutomationAppGlyph({
  tone = "webhook",
  icon,
}: {
  tone?: AutomationAppTone;
  icon?: ReactNode;
}) {
  if (icon) return <span className="inline-flex size-3 items-center justify-center">{icon}</span>;
  if (tone === "mail") return <MailAppGlyph />;
  if (tone === "crm") return <CrmAppGlyph />;
  if (tone === "billing") return <BillingAppGlyph />;
  if (tone === "chat") return <ChatAppGlyph />;
  if (tone === "docs") return <DocsAppGlyph />;
  return <SecondaryAppGlyph tone={tone} />;
}

function AutomationAgentMark({
  pattern = DEFAULT_AUTOMATION_MARK,
  busy,
  reducedMotion,
}: {
  pattern?: readonly number[];
  busy: boolean;
  reducedMotion: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      data-agent-mark=""
      data-busy={busy ? "true" : undefined}
      className="grid grid-cols-3 gap-[1.5px] scale-85"
    >
      {Array.from({ length: 9 }, (_, idx) => {
        const lit = Boolean(pattern[idx]);
        const animateCell = busy && lit && !reducedMotion && idx % 2 === 0;
        return (
          <span
            key={idx}
            className={cn(
              "block size-[3px] rounded-[0.8px]",
              lit ? "bg-palette-blue" : "bg-palette-blue/18",
              animateCell && "animate-pulse",
            )}
          />
        );
      })}
    </span>
  );
}
function NavItemMeta({ item }: { item: AutomationNavItem }) {
  if (item.badge !== undefined) {
    return <span className={automationBadgeClass()}>{item.badge}</span>;
  }
  if (item.meta !== undefined) {
    return (
      <span className="shrink-0 pr-1 text-xs leading-4 text-muted-foreground tabular-nums">
        {item.meta}
      </span>
    );
  }
  return null;
}

function NavLiveDot({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <span aria-hidden="true" className="absolute -top-0.5 -right-0.5 flex size-[7px]">
      {!reducedMotion ? (
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-palette-blue/70" />
      ) : null}
      <span className="relative inline-flex size-[7px] rounded-full bg-palette-blue ring-2 ring-sidebar" />
    </span>
  );
}

interface PrimaryNavRowProps {
  item: AutomationNavItem;
  active: boolean;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: AutomationSidebarLabels;
  onSelect: () => void;
}

function PrimaryNavRow(p: PrimaryNavRowProps) {
  return (
    <button
      type="button"
      aria-current={p.active ? "page" : undefined}
      aria-label={buildNavAriaLabel(p.item, p.labels)}
      title={p.item.label}
      onClick={p.onSelect}
      className={automationNavRowClass(p.active, p.collapsed)}
    >
      <span
        className={cn(
          "relative inline-flex size-4 shrink-0 items-center justify-center",
          p.active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
        )}
      >
        <AutomationNavGlyph icon={p.item.icon} />
        {p.item.live ? <NavLiveDot reducedMotion={p.reducedMotion} /> : null}
      </span>
      {!p.collapsed ? (
        <>
          <span className="min-w-0 flex-1 truncate">{p.item.label}</span>
          <NavItemMeta item={p.item} />
        </>
      ) : null}
    </button>
  );
}

interface AutomationPrimaryNavProps {
  navId: string;
  items: readonly AutomationNavItem[];
  currentId: string | undefined;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: AutomationSidebarLabels;
  onSelectNav: (item: AutomationNavItem) => void;
}

function AutomationPrimaryNav(p: AutomationPrimaryNavProps) {
  if (p.items.length === 0) return null;
  return (
    <nav aria-label={`${p.labels.primaryNavLabel} ${p.navId}`} className="flex flex-col gap-[1px]">
      {p.items.map((item) => (
        <PrimaryNavRow
          key={item.id}
          item={item}
          active={p.currentId === item.id}
          collapsed={p.collapsed}
          reducedMotion={p.reducedMotion}
          labels={p.labels}
          onSelect={() => p.onSelectNav(item)}
        />
      ))}
    </nav>
  );
}

function FlowLeadingTiles({
  flow,
  busy,
  collapsed,
  reducedMotion,
}: {
  flow: AutomationWorkflowItem;
  busy: boolean;
  collapsed: boolean;
  reducedMotion: boolean;
}) {
  if (flow.agent) {
    return (
      <span className={cn("inline-flex shrink-0 items-center", !collapsed && "w-8")}>
        <span className={cn(automationAppTileClass(0, collapsed), flow.paused && "opacity-50")}>
          <AutomationAgentMark
            pattern={flow.markPattern}
            busy={busy && !flow.paused}
            reducedMotion={reducedMotion}
          />
        </span>
      </span>
    );
  }
  const visibleApps = (flow.apps ?? []).slice(0, 2);
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center",
        !collapsed && "w-8",
        flow.paused && "opacity-50",
      )}
    >
      {visibleApps.map((app, idx) => (
        <span key={app.id} className={automationAppTileClass(idx, collapsed)}>
          <AutomationAppGlyph tone={app.tone} icon={app.icon} />
        </span>
      ))}
    </span>
  );
}

function FlowRunStrip({
  flow,
  runs,
  reducedMotion,
  labels,
}: {
  flow: AutomationWorkflowItem;
  runs: ReturnType<typeof sanitizeAutomationRuns>;
  reducedMotion: boolean;
  labels: AutomationSidebarLabels;
}) {
  if (flow.paused) {
    return (
      <span aria-hidden="true" className="shrink-0 pr-0.5 text-xs text-muted-foreground">
        {labels.pausedLabel}
      </span>
    );
  }
  if (runs.length === 0) return null;
  return (
    <span
      aria-hidden="true"
      data-run-strip=""
      className="flex h-5 shrink-0 items-center gap-[2px] pr-0.5"
    >
      {runs.map((status, idx) => (
        <span
          key={`${flow.id}-run-${idx}`}
          data-run-status={status}
          className={automationRunPillClass(status, reducedMotion)}
        />
      ))}
    </span>
  );
}

interface PinnedFlowRowProps {
  flow: AutomationWorkflowItem;
  active: boolean;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: AutomationSidebarLabels;
  onSelect: () => void;
}

function PinnedFlowRow(p: PinnedFlowRowProps) {
  const runs = sanitizeAutomationRuns(p.flow.runs);
  const busy = runs.includes("running");
  return (
    <button
      type="button"
      data-kind="flow"
      data-paused={p.flow.paused ? "true" : undefined}
      aria-current={p.active ? "page" : undefined}
      aria-label={buildFlowAriaLabel(p.flow, runs, p.labels)}
      title={p.flow.label}
      onClick={p.onSelect}
      className={automationFlowRowClass(p.active, p.collapsed)}
    >
      <FlowLeadingTiles
        flow={p.flow}
        busy={busy}
        collapsed={p.collapsed}
        reducedMotion={p.reducedMotion}
      />
      {!p.collapsed ? (
        <>
          <span className={cn("min-w-0 flex-1 truncate", p.flow.paused && "opacity-50")}>
            {p.flow.label}
          </span>
          <FlowRunStrip
            flow={p.flow}
            runs={runs}
            reducedMotion={p.reducedMotion}
            labels={p.labels}
          />
        </>
      ) : null}
    </button>
  );
}

interface AutomationPinnedFlowsProps {
  flows?: AutomationFlowsGroup;
  items: readonly AutomationWorkflowItem[];
  currentId: string | undefined;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: AutomationSidebarLabels;
  onSelectFlow: (flow: AutomationWorkflowItem) => void;
}

function AutomationPinnedFlows(p: AutomationPinnedFlowsProps) {
  if (p.items.length === 0) return null;
  const heading = p.flows?.label ?? p.labels.flowsGroupLabel;
  return (
    <div className="flex flex-col gap-0.5">
      {!p.collapsed ? (
        <div className="flex h-7 items-center justify-between pr-0.5 pl-2">
          <span className="text-xs leading-4 font-medium text-muted-foreground">{heading}</span>
          {p.flows?.onAdd ? (
            <button
              type="button"
              aria-label={p.labels.addFlowLabel}
              onClick={p.flows.onAdd}
              className={automationIconBtnClass("sm")}
            >
              <Plus size={14} strokeWidth={1.7} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-col gap-[1px]">
        {p.items.map((flow) => (
          <PinnedFlowRow
            key={flow.id}
            flow={flow}
            active={p.currentId === flow.id}
            collapsed={p.collapsed}
            reducedMotion={p.reducedMotion}
            labels={p.labels}
            onSelect={() => p.onSelectFlow(flow)}
          />
        ))}
      </div>
    </div>
  );
}
function WorkspaceBadgeContent({ workspace }: { workspace: AutomationWorkspace }) {
  return (
    <>
      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-primary text-primary-foreground">
        <AutomationWorkspaceLogo logo={workspace.logo} />
      </span>
      <span className="min-w-0 truncate text-[13px] font-medium text-foreground">
        {workspace.name}
      </span>
      {workspace.plan ? (
        <span className="shrink-0 rounded-full bg-foreground/[0.06] px-1.5 text-[11px] leading-[18px] font-medium text-muted-foreground">
          {workspace.plan}
        </span>
      ) : null}
    </>
  );
}

function AutomationHeader({
  workspace,
  collapsed,
  labels,
  onToggleCollapse,
}: {
  workspace: AutomationWorkspace;
  collapsed: boolean;
  labels: AutomationSidebarLabels;
  onToggleCollapse: () => void;
}) {
  return (
    <div className="flex h-8 shrink-0 items-center justify-between gap-1 px-0.5">
      {!collapsed ? (
        workspace.onSwitch ? (
          <button
            type="button"
            aria-label={`${labels.workspaceSwitchLabel}：${workspace.name}`}
            onClick={workspace.onSwitch}
            className="flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent pr-1.5 pl-1 text-left transition-colors hover:bg-accent/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <WorkspaceBadgeContent workspace={workspace} />
            <ChevronsUpDown
              size={14}
              strokeWidth={1.6}
              aria-hidden="true"
              className="ml-auto shrink-0 text-muted-foreground"
            />
          </button>
        ) : (
          <div className="flex h-8 min-w-0 flex-1 items-center gap-2 pr-1.5 pl-1">
            <WorkspaceBadgeContent workspace={workspace} />
          </div>
        )
      ) : null}
      <button
        type="button"
        aria-expanded={!collapsed}
        aria-label={collapsed ? labels.expandLabel : labels.collapseLabel}
        title={collapsed ? labels.expandLabel : labels.collapseLabel}
        onClick={onToggleCollapse}
        className={cn(automationIconBtnClass(collapsed ? "lg" : "md"), collapsed && "mx-auto")}
      >
        <PanelLeft size={16} strokeWidth={1.6} aria-hidden="true" />
      </button>
    </div>
  );
}

function AutomationActionRow({
  create,
  onSearch,
  collapsed,
  labels,
}: {
  create?: AutomationCreateAction;
  onSearch?: () => void;
  collapsed: boolean;
  labels: AutomationSidebarLabels;
}) {
  if (!create && (!onSearch || collapsed)) return null;
  return (
    <div className="flex h-8 shrink-0 items-center gap-1.5 px-0.5">
      {create ? (
        <button
          type="button"
          aria-label={collapsed ? create.label : undefined}
          title={create.label}
          onClick={create.onClick}
          className={automationCreateBtnClass(collapsed)}
        >
          <Plus size={15} strokeWidth={1.9} aria-hidden="true" />
          {!collapsed ? <span className="truncate">{create.label}</span> : null}
        </button>
      ) : null}
      {!collapsed && onSearch ? (
        <button
          type="button"
          aria-label={labels.searchLabel}
          title={labels.searchLabel}
          onClick={onSearch}
          className={automationIconBtnClass("lg", true)}
        >
          <Search size={16} strokeWidth={1.6} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

function UsageCardFooter({ usage }: { usage: AutomationUsageMeter }) {
  if (!usage.detail && !usage.action) return null;
  return (
    <div className="flex items-center justify-between gap-2 text-xs leading-4">
      <span className="truncate text-muted-foreground">{usage.detail ?? ""}</span>
      {usage.action ? (
        <button
          type="button"
          onClick={usage.action.onClick}
          className="shrink-0 cursor-pointer rounded-[5px] border-0 bg-transparent px-1 py-0.5 text-xs font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {usage.action.label}
        </button>
      ) : null}
    </div>
  );
}

function AutomationUsageCard({
  usage,
  surface,
}: {
  usage: AutomationUsageMeter;
  surface: AutomationSidebarSurface;
}) {
  const ratio = computeUsageRatio(usage.used, usage.limit);
  const isHigh = ratio >= AUTOMATION_USAGE_HIGH_RATIO;
  const fullSummary = `${usage.used.toLocaleString("zh-CN")} / ${usage.limit.toLocaleString("zh-CN")}`;

  return (
    <div
      data-usage-card=""
      data-high={isHigh ? "true" : undefined}
      className={automationUsageCardClass(surface)}
    >
      <div className="flex items-baseline justify-between gap-2 text-[13px] leading-5">
        <span className="truncate font-medium text-foreground">{usage.label}</span>
        <span title={fullSummary} className="shrink-0 text-xs tabular-nums">
          <span className="font-medium text-foreground">
            {formatAutomationUsageCount(usage.used)}
          </span>
          <span className="text-muted-foreground">
            {" "}
            / {formatAutomationUsageCount(usage.limit)}
          </span>
        </span>
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-foreground/[0.07]">
        <div
          data-usage-bar=""
          data-high={isHigh ? "true" : undefined}
          style={{ width: `${(ratio * 100).toFixed(1)}%` }}
          className={cn(
            "h-full rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
            isHigh ? "bg-palette-pink" : "bg-palette-blue",
          )}
        />
      </div>
      <UsageCardFooter usage={usage} />
    </div>
  );
}

function AutomationAvatar({ user }: { user: AutomationUser }) {
  if (user.avatar) {
    return (
      <img
        src={user.avatar}
        alt={user.name}
        className="size-7 shrink-0 rounded-full object-cover ring-1 ring-border"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-medium text-foreground ring-1 ring-border"
    >
      {userInitials(user.name)}
    </span>
  );
}

function AutomationUserFooter({
  user,
  collapsed,
  labels,
}: {
  user: AutomationUser;
  collapsed: boolean;
  labels: AutomationSidebarLabels;
}) {
  if (collapsed) {
    return (
      <div title={user.name} className="mx-auto flex items-center justify-center py-0.5">
        <AutomationAvatar user={user} />
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2.5 px-0.5 pt-0.5">
      <AutomationAvatar user={user} />
      <div className="min-w-0 flex-1">
        <p className="m-0 truncate text-[13px] leading-4 font-medium text-foreground">
          {user.name}
        </p>
        {user.detail ? (
          <p className="m-0 truncate text-xs leading-4 text-muted-foreground">{user.detail}</p>
        ) : null}
      </div>
      {user.onSettings ? (
        <button
          type="button"
          aria-label={labels.settingsLabel}
          title={labels.settingsLabel}
          onClick={user.onSettings}
          className={automationIconBtnClass("md")}
        >
          <Settings size={16} strokeWidth={1.6} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
interface AutomationInteractiveState {
  currentId: string | undefined;
  collapsed: boolean;
  selectNav: (item: AutomationNavItem) => void;
  selectFlow: (flow: AutomationWorkflowItem) => void;
  toggleCollapse: () => void;
}

const useAutomationReducedMotion = (): boolean => Boolean(useReducedMotion());

function useAutomationSidebarState(
  props: AutomationSidebarBaseProps,
  navItems: readonly AutomationNavItem[],
  flowItems: readonly AutomationWorkflowItem[],
): AutomationInteractiveState {
  const initialId = props.defaultCurrent ?? flowItems[0]?.id ?? navItems[0]?.id;
  const [innerCurrent, setInnerCurrent] = useState<string | undefined>(initialId);
  const [innerCollapsed, setInnerCollapsed] = useState<boolean>(Boolean(props.defaultCollapsed));

  const currentId = props.current !== undefined ? props.current : innerCurrent;
  const collapsed = props.collapsed !== undefined ? props.collapsed : innerCollapsed;

  const commitSelect = (id: string, kind: "nav" | "flow", label: string) => {
    if (props.current === undefined) setInnerCurrent(id);
    props.onSelect?.(id, { kind, label });
  };

  const toggleCollapse = () => {
    const next = !collapsed;
    if (props.collapsed === undefined) setInnerCollapsed(next);
    props.onCollapsedChange?.(next);
  };

  return {
    currentId,
    collapsed,
    selectNav: (item) => commitSelect(item.id, "nav", item.label),
    selectFlow: (flow) => commitSelect(flow.id, "flow", flow.label),
    toggleCollapse,
  };
}
const EMPTY_AUTOMATION_NAV: readonly AutomationNavItem[] = [];
const FALLBACK_AUTOMATION_WS: AutomationWorkspace = { name: "自动化工作台" };

const pickAutomationAsideAttrs = (
  props: AutomationSidebarProps<unknown>,
): Omit<ComponentProps<"aside">, "onSelect"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    surface: _su,
    workspace: _ws,
    create: _cr,
    onSearch: _os,
    nav: _nv,
    flows: _fl,
    usage: _us,
    user: _ur,
    current: _cu,
    defaultCurrent: _dc,
    onSelect: _osl,
    collapsed: _co,
    defaultCollapsed: _dco,
    onCollapsedChange: _occ,
    label: _la,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

interface ResolvedAutomationBundle {
  workspace: AutomationWorkspace;
  create?: AutomationCreateAction;
  navItems: readonly AutomationNavItem[];
  flows?: AutomationFlowsGroup;
  flowItems: readonly AutomationWorkflowItem[];
  usage?: AutomationUsageMeter;
  user?: AutomationUser;
}

const resolveAutomationHead = <TSource,>(
  props: AutomationSidebarProps<TSource>,
  adapted: AutomationSidebarData | undefined,
) => ({
  workspace: props.workspace ?? adapted?.workspace ?? FALLBACK_AUTOMATION_WS,
  create: props.create ?? adapted?.create,
  navItems: dedupeAutomationItems(props.nav ?? adapted?.nav ?? EMPTY_AUTOMATION_NAV),
});

const resolveAutomationBundle = <TSource,>(
  props: AutomationSidebarProps<TSource>,
  adapted: AutomationSidebarData | undefined,
): ResolvedAutomationBundle => {
  const flows = props.flows ?? adapted?.flows;
  return {
    ...resolveAutomationHead(props, adapted),
    flows,
    flowItems: dedupeAutomationItems(flows?.items ?? []),
    usage: props.usage ?? adapted?.usage,
    user: props.user ?? adapted?.user,
  };
};

interface AutomationBodyProps {
  navId: string;
  bundle: ResolvedAutomationBundle;
  surface: AutomationSidebarSurface;
  reducedMotion: boolean;
  labels: AutomationSidebarLabels;
  onSearch?: () => void;
  state: ReturnType<typeof useAutomationSidebarState>;
}

function AutomationMiddleScroll(p: AutomationBodyProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-0.5 pb-1">
      <AutomationPrimaryNav
        navId={p.navId}
        items={p.bundle.navItems}
        currentId={p.state.currentId}
        collapsed={p.state.collapsed}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
        onSelectNav={p.state.selectNav}
      />
      <AutomationPinnedFlows
        flows={p.bundle.flows}
        items={p.bundle.flowItems}
        currentId={p.state.currentId}
        collapsed={p.state.collapsed}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
        onSelectFlow={p.state.selectFlow}
      />
    </div>
  );
}

function AutomationSidebarBody(p: AutomationBodyProps) {
  return (
    <>
      <AutomationHeader
        workspace={p.bundle.workspace}
        collapsed={p.state.collapsed}
        labels={p.labels}
        onToggleCollapse={p.state.toggleCollapse}
      />
      <AutomationActionRow
        create={p.bundle.create}
        onSearch={p.onSearch}
        collapsed={p.state.collapsed}
        labels={p.labels}
      />
      <AutomationMiddleScroll {...p} />
      <div className="flex shrink-0 flex-col gap-2.5 px-0.5 pt-0.5">
        {!p.state.collapsed && p.bundle.usage ? (
          <AutomationUsageCard usage={p.bundle.usage} surface={p.surface} />
        ) : null}
        {p.bundle.user ? (
          <AutomationUserFooter
            user={p.bundle.user}
            collapsed={p.state.collapsed}
            labels={p.labels}
          />
        ) : null}
      </div>
    </>
  );
}

export function AutomationSidebar<TSource = AutomationSidebarData>(
  props: AutomationSidebarProps<TSource>,
) {
  const asideId = useId();
  const adapted = useAdaptedData<AutomationSidebarData, TSource>(props);
  const bundle = resolveAutomationBundle(props, adapted);
  const surface = props.surface ?? "clean";
  const reducedMotion = useAutomationReducedMotion();
  const state = useAutomationSidebarState(props, bundle.navItems, bundle.flowItems);
  const labels = useMemo(
    () => ({ ...DEFAULT_AUTOMATION_SIDEBAR_LABELS, ...props.labels }),
    [props.labels],
  );
  const isEmpty = bundle.navItems.length === 0 && bundle.flowItems.length === 0;

  return (
    <aside
      aria-label={props.label ?? `${bundle.workspace.name} ${labels.sidebarLabel} ${asideId}`}
      data-collapsed={state.collapsed ? "true" : undefined}
      data-surface={surface}
      className={automationRootClass(state.collapsed, surface, props.className)}
      {...pickAutomationAsideAttrs(props as AutomationSidebarProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, isEmpty)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
        className="flex min-h-0 flex-1 flex-col gap-3"
      >
        <AutomationSidebarBody
          navId={asideId}
          bundle={bundle}
          surface={surface}
          reducedMotion={reducedMotion}
          labels={labels}
          onSearch={props.onSearch}
          state={state}
        />
      </DataState>
    </aside>
  );
}
