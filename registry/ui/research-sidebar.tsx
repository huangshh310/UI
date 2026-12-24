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
  Bell,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ChevronsUpDown,
  ClipboardList,
  Clock,
  FileText,
  Folder,
  Globe,
  Network,
  PanelLeft,
  Plus,
  Search,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  isValidElement,
  type ComponentProps,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";

export const rsbRootClass = (
  collapsed: boolean,
  surface: ResearchSidebarSurface,
  className?: string,
): string =>
  cn(
    "relative flex h-full shrink-0 flex-col gap-3 overflow-hidden rounded-xl bg-sidebar px-3 pt-3.5 pb-3 text-[13px] leading-5 text-foreground antialiased",
    "transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
    collapsed ? "w-14" : "w-[272px]",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
    className,
  );

export const rsbElevatedBtnClass = (size: "md" | "lg"): string =>
  cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-card text-muted-foreground transition-colors duration-150",
    "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
    "hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    size === "md" ? "size-7" : "size-9",
  );

export const rsbPrimaryBtnClass = (collapsed: boolean): string =>
  cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border-0 bg-primary font-medium text-primary-foreground shadow-xs transition-opacity duration-150",
    "hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    collapsed ? "mx-auto size-8 p-0" : "h-9 min-w-0 flex-1 gap-2 px-2.5 text-[13px]",
  );

export const rsbRowBtnClass = (
  active: boolean,
  collapsed: boolean,
  compact = false,
  useMotionBg = false,
): string =>
  cn(
    "group relative flex cursor-pointer items-center rounded-md border-0 text-[13px] leading-5 transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
    collapsed
      ? "mx-auto size-8 justify-center p-0"
      : compact
        ? "h-[30px] w-full gap-2 px-2 text-left"
        : "h-8 w-full gap-2.5 px-2 text-left",
    active
      ? useMotionBg
        ? "bg-transparent font-medium text-foreground"
        : "bg-accent font-medium text-foreground"
      : "bg-transparent text-foreground hover:bg-accent/70",
  );

export const rsbFootCardClass = (surface: ResearchSidebarSurface, collapsed: boolean): string => {
  if (collapsed) return "flex flex-col items-center";
  return cn(
    "flex flex-col rounded-[10px] bg-card p-1",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
  );
};

export const rsbSwitchTrackClass = (checked: boolean): string =>
  cn(
    "relative inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 transition-colors duration-200",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    checked ? "bg-primary" : "bg-foreground/15",
  );

export const rsbSwitchThumbClass = (checked: boolean): string =>
  cn(
    "pointer-events-none block size-3 rounded-full bg-card shadow-xs transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
    checked ? "translate-x-3" : "translate-x-0",
  );
export type ResearchSidebarSurface = "clean" | "classic";

export type ResearchNavIcon = "sources" | "projects" | "alerts" | "notes" | "board" | "survey";

export type ResearchSourceTone = "brand" | "papers" | "web" | "dataset";

export interface ResearchBrand {
  name: string;
  logo?: ReactNode;
}

export interface ResearchPrimaryAction {
  label: string;
  shortcut?: string;
  busy?: boolean;
  onClick?: () => void;
}

export interface ResearchItemAction {
  label: string;
  onClick?: () => void;
}

export interface ResearchNavItem {
  id: string;
  label: string;
  icon?: ResearchNavIcon | ReactNode;
  agent?: boolean;
  busy?: boolean;
  meta?: number | string;
  badge?: number | string;
  shortcut?: string;
  action?: ResearchItemAction;
}

export interface ResearchNotebookGroup {
  label?: string;
  title: string;
  icon?: ReactNode;
  defaultOpen?: boolean;
  items: readonly ResearchNavItem[];
}

export interface ResearchHistoryItem {
  id: string;
  label: string;
  meta?: string;
}

export interface ResearchHistoryGroup {
  label?: string;
  items: readonly ResearchHistoryItem[];
  onShowAll?: () => void;
}

export interface ResearchSourceApp {
  id: string;
  label: string;
  tone?: ResearchSourceTone;
  icon?: ReactNode;
}

export interface ResearchSourcesSummary {
  count: number;
  label?: string;
  apps?: readonly ResearchSourceApp[];
  onClick?: () => void;
}

export interface ResearchModelOption {
  name: string;
  logo?: ReactNode;
  onClick?: () => void;
}

export interface ResearchUser {
  name: string;
  detail?: string;
  avatar?: string;
  onClick?: () => void;
}

export interface ResearchActiveMeta {
  kind: "nav" | "notebook" | "history";
  label: string;
}

export interface ResearchSidebarData {
  brand: ResearchBrand;
  primary?: ResearchPrimaryAction;
  nav: readonly ResearchNavItem[];
  notebook?: ResearchNotebookGroup;
  history?: ResearchHistoryGroup;
  sources?: ResearchSourcesSummary;
  model?: ResearchModelOption;
  user?: ResearchUser;
}

export interface ResearchSidebarLabels extends DataStateLabels {
  sidebarLabel: string;
  primaryNavLabel: string;
  notebookRegionLabel: string;
  historyRegionLabel: string;
  collapseLabel: string;
  expandLabel: string;
  searchLabel: string;
  allResearchLabel: string;
  sourcesUnit: (count: number) => string;
  deepResearchLabel: string;
}

export interface ResearchSidebarBaseProps
  extends Omit<ComponentProps<"aside">, "onSelect">, DataStatusProps {
  surface?: ResearchSidebarSurface;
  brand?: ResearchBrand;
  primary?: ResearchPrimaryAction;
  onSearch?: () => void;
  nav?: readonly ResearchNavItem[];
  notebook?: ResearchNotebookGroup;
  history?: ResearchHistoryGroup;
  sources?: ResearchSourcesSummary;
  model?: ResearchModelOption;
  deepResearch?: boolean;
  defaultDeepResearch?: boolean;
  onDeepResearchChange?: (enabled: boolean) => void;
  user?: ResearchUser;
  current?: string;
  defaultCurrent?: string;
  onSelect?: (id: string, meta: ResearchActiveMeta) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  label?: string;
  labels?: Partial<ResearchSidebarLabels>;
}

export type ResearchSidebarProps<TSource = ResearchSidebarData> = ResearchSidebarBaseProps &
  DataSourceProps<ResearchSidebarData, TSource>;
const RSB_PRIMARY_MARK: readonly number[] = [1, 1, 1, 1, 0, 1, 1, 1, 1];
const RSB_AGENT_MARK: readonly number[] = [1, 0, 1, 0, 1, 0, 1, 1, 1];

const DEFAULT_RESEARCH_SIDEBAR_LABELS: ResearchSidebarLabels = {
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

const dedupeResearchAll = (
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

const researchUserInitials = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed) return "研";
  const parts = trimmed.split(/\s+/);
  const [first, second] = parts;
  if (first && second) return `${first[0] ?? ""}${second[0] ?? ""}`.toUpperCase();
  return trimmed.slice(0, 2);
};
function ResearchBrandLogo({ logo }: { logo?: ReactNode }) {
  if (logo) return <>{logo}</>;
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="17" height="17" rx="4.5" fill="currentColor" />
      <rect x="5" y="5" width="4" height="4" rx="1" fill="var(--ui-background)" />
      <rect x="11" y="5" width="4" height="4" rx="1" fill="var(--ui-background)" opacity="0.5" />
      <rect x="5" y="11" width="4" height="4" rx="1" fill="var(--ui-background)" opacity="0.5" />
      <rect x="11" y="11" width="4" height="4" rx="1" fill="var(--ui-background)" />
    </svg>
  );
}

function ResearchPixelMark({
  tone,
  busy,
  reducedMotion,
}: {
  tone: "primary" | "agent";
  busy: boolean;
  reducedMotion: boolean;
}) {
  const pattern = tone === "primary" ? RSB_PRIMARY_MARK : RSB_AGENT_MARK;
  const litClass = tone === "primary" ? "bg-primary-foreground" : "bg-palette-blue";
  return (
    <span
      aria-hidden="true"
      data-rsb-mark={tone}
      data-busy={busy ? "true" : undefined}
      className="grid shrink-0 grid-cols-3 gap-[1.5px]"
    >
      {pattern.map((lit, idx) => {
        const delay = (Math.floor(idx / 3) + (idx % 3)) * 0.13;
        if (!lit) return <span key={idx} className="block size-[3px] rounded-[0.75px]" />;
        if (!busy || reducedMotion) {
          return <span key={idx} className={`block size-[3px] rounded-[0.75px] ${litClass}`} />;
        }
        return (
          <motion.span
            key={idx}
            animate={{ opacity: [0.28, 1, 0.28] }}
            transition={{ duration: 1.25, repeat: Infinity, delay, ease: "easeInOut" }}
            className={`block size-[3px] rounded-[0.75px] ${litClass}`}
          />
        );
      })}
    </span>
  );
}

function ResearchNavGlyph({
  icon,
  agent,
  busy,
  reducedMotion,
}: {
  icon?: ResearchNavIcon | ReactNode;
  agent?: boolean;
  busy?: boolean;
  reducedMotion: boolean;
}) {
  if (agent)
    return <ResearchPixelMark tone="agent" busy={Boolean(busy)} reducedMotion={reducedMotion} />;
  if (isValidElement(icon)) return icon;
  const p = { size: 15, strokeWidth: 1.6, "aria-hidden": true as const };
  if (icon === "projects") return <Folder {...p} />;
  if (icon === "alerts") return <Bell {...p} />;
  if (icon === "notes") return <FileText {...p} />;
  if (icon === "board") return <Network {...p} />;
  if (icon === "survey") return <ClipboardList {...p} />;
  return <BookOpen {...p} />;
}

function ResearchSourceGlyph({
  tone = "brand",
  icon,
}: {
  tone?: ResearchSourceTone;
  icon?: ReactNode;
}) {
  if (icon) return <>{icon}</>;
  if (tone === "papers") {
    return (
      <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <circle cx="7" cy="7" r="4.8" stroke="var(--ui-palette-red)" strokeWidth="1.5" />
        <circle cx="7" cy="7" r="2" fill="var(--ui-palette-pink)" />
      </svg>
    );
  }
  if (tone === "web") {
    return <Globe size={13} strokeWidth={1.7} aria-hidden="true" className="text-palette-blue" />;
  }
  if (tone === "dataset") {
    return (
      <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <rect
          x="2"
          y="2.5"
          width="10"
          height="9"
          rx="2"
          fill="var(--ui-palette-teal)"
          opacity="0.22"
        />
        <path
          d="M4.5 5.5H9.5M4.5 8.5H8"
          stroke="var(--ui-palette-teal)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="4.5" height="4.5" rx="1" fill="currentColor" />
      <rect x="7.5" y="7.5" width="4.5" height="4.5" rx="1" fill="currentColor" />
      <rect x="7.5" y="2" width="4.5" height="4.5" rx="1" fill="currentColor" opacity="0.35" />
    </svg>
  );
}
function ResearchHistoryRow({
  sectionId,
  item,
  active,
  reducedMotion,
  onSelect,
}: {
  sectionId: string;
  item: ResearchHistoryItem;
  active: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}) {
  const useMotionBg = active && !reducedMotion;
  return (
    <button
      type="button"
      data-bare="true"
      aria-current={active ? "page" : undefined}
      title={item.label}
      onClick={onSelect}
      className={rsbRowBtnClass(active, false, false, useMotionBg)}
    >
      {useMotionBg ? (
        <motion.span
          aria-hidden="true"
          layoutId={`rsb-active-${sectionId}`}
          transition={{ type: "spring", stiffness: 440, damping: 34 }}
          className="pointer-events-none absolute inset-0 rounded-md bg-accent"
        />
      ) : null}
      <span className="relative z-10 min-w-0 flex-1 truncate">{item.label}</span>
      {item.meta ? (
        <span className="relative z-10 shrink-0 text-xs text-muted-foreground tabular-nums">
          {item.meta}
        </span>
      ) : null}
    </button>
  );
}

interface ResearchHistorySectionProps {
  sectionId: string;
  history?: ResearchHistoryGroup;
  items: readonly ResearchHistoryItem[];
  currentId: string | undefined;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: ResearchSidebarLabels;
  onSelectHistory: (item: ResearchHistoryItem) => void;
}

function ResearchHistorySection(p: ResearchHistorySectionProps) {
  if (p.collapsed || p.items.length === 0) return null;
  const heading = p.history?.label ?? p.labels.historyRegionLabel;

  return (
    <section
      aria-label={`${heading} ${p.sectionId}`}
      className="flex flex-col gap-1 border-t border-border/70 pt-3.5"
    >
      <div className="flex h-6 items-center justify-between pr-0.5 pl-2">
        <span className="text-xs leading-4 font-medium text-muted-foreground">{heading}</span>
        {p.history?.onShowAll ? (
          <button
            type="button"
            aria-label={p.labels.allResearchLabel}
            title={p.labels.allResearchLabel}
            onClick={p.history.onShowAll}
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          >
            <Clock size={14} strokeWidth={1.6} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <div className="flex flex-col gap-[1px]">
        {p.items.map((item) => (
          <ResearchHistoryRow
            key={item.id}
            sectionId={p.sectionId}
            item={item}
            active={p.currentId === item.id}
            reducedMotion={p.reducedMotion}
            onSelect={() => p.onSelectHistory(item)}
          />
        ))}
      </div>
    </section>
  );
}
function ResearchActivePill({ layoutKey, show }: { layoutKey: string; show: boolean }) {
  if (!show) return null;
  return (
    <motion.span
      aria-hidden="true"
      layoutId={layoutKey}
      transition={{ type: "spring", stiffness: 440, damping: 34 }}
      className="pointer-events-none absolute inset-0 rounded-md bg-accent"
    />
  );
}

function NavTrailingMeta({ item }: { item: ResearchNavItem }) {
  if (item.badge !== undefined) {
    return (
      <span className="relative z-10 inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md bg-foreground/[0.06] px-1.5 text-xs font-medium text-muted-foreground tabular-nums">
        {item.badge}
      </span>
    );
  }
  if (item.shortcut) {
    return (
      <span className="relative z-10 shrink-0 text-[11px] font-medium text-muted-foreground tabular-nums">
        {item.shortcut}
      </span>
    );
  }
  if (item.meta !== undefined) {
    return (
      <span className="relative z-10 shrink-0 text-xs text-muted-foreground tabular-nums">
        {item.meta}
      </span>
    );
  }
  return null;
}

interface PrimaryNavRowProps {
  navId: string;
  item: ResearchNavItem;
  active: boolean;
  collapsed: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}

function PrimaryNavRow(p: PrimaryNavRowProps) {
  const hasAction = !p.collapsed && Boolean(p.item.action);
  const useMotionBg = p.active && !p.collapsed && !p.reducedMotion;
  return (
    <div className="relative flex items-center">
      <button
        type="button"
        aria-current={p.active ? "page" : undefined}
        title={p.item.label}
        onClick={p.onSelect}
        className={cn(
          rsbRowBtnClass(p.active, p.collapsed, false, useMotionBg),
          hasAction && "pr-8",
        )}
      >
        <ResearchActivePill layoutKey={`rsb-active-${p.navId}`} show={useMotionBg} />
        <span
          className={cn(
            "relative z-10 inline-flex size-4 shrink-0 items-center justify-center",
            p.active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
          )}
        >
          <ResearchNavGlyph
            icon={p.item.icon}
            agent={p.item.agent}
            busy={p.item.busy}
            reducedMotion={p.reducedMotion}
          />
        </span>
        {!p.collapsed ? (
          <>
            <span className="relative z-10 min-w-0 flex-1 truncate">{p.item.label}</span>
            <NavTrailingMeta item={p.item} />
          </>
        ) : null}
      </button>
      {hasAction && p.item.action ? (
        <button
          type="button"
          aria-label={p.item.action.label}
          title={p.item.action.label}
          onClick={p.item.action.onClick}
          className="absolute right-1 z-20 inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          <Plus size={14} strokeWidth={1.7} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

interface ResearchPrimaryNavProps {
  navId: string;
  items: readonly ResearchNavItem[];
  currentId: string | undefined;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: ResearchSidebarLabels;
  onSelectNav: (item: ResearchNavItem) => void;
}

function ResearchPrimaryNav(p: ResearchPrimaryNavProps) {
  if (p.items.length === 0) return null;
  return (
    <nav aria-label={`${p.labels.primaryNavLabel} ${p.navId}`} className="flex flex-col gap-[1px]">
      {p.items.map((item) => (
        <PrimaryNavRow
          key={item.id}
          navId={p.navId}
          item={item}
          active={p.currentId === item.id}
          collapsed={p.collapsed}
          reducedMotion={p.reducedMotion}
          onSelect={() => p.onSelectNav(item)}
        />
      ))}
    </nav>
  );
}

interface NotebookTreeRowProps {
  sectionId: string;
  item: ResearchNavItem;
  active: boolean;
  isLast: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}

function NotebookTreeRow(p: NotebookTreeRowProps) {
  const useMotionBg = p.active && !p.reducedMotion;
  return (
    <div className="relative pl-5">
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-0 left-2.5 w-px bg-border",
          p.isLast ? "h-3.5" : "bottom-0",
        )}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 left-2.5 size-2 rounded-bl-[6px] border-b border-l border-border"
      />
      <button
        type="button"
        aria-current={p.active ? "page" : undefined}
        title={p.item.label}
        onClick={p.onSelect}
        className={rsbRowBtnClass(p.active, false, true, useMotionBg)}
      >
        <ResearchActivePill layoutKey={`rsb-active-${p.sectionId}`} show={useMotionBg} />
        <span
          className={cn(
            "relative z-10 inline-flex size-4 shrink-0 items-center justify-center",
            p.active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
          )}
        >
          <ResearchNavGlyph
            icon={p.item.icon}
            agent={p.item.agent}
            busy={p.item.busy}
            reducedMotion={p.reducedMotion}
          />
        </span>
        <span className="relative z-10 min-w-0 flex-1 truncate">{p.item.label}</span>
        <NavTrailingMeta item={p.item} />
      </button>
    </div>
  );
}

interface ResearchNotebookSectionProps {
  sectionId: string;
  notebook?: ResearchNotebookGroup;
  items: readonly ResearchNavItem[];
  currentId: string | undefined;
  open: boolean;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: ResearchSidebarLabels;
  onToggleOpen: () => void;
  onSelectItem: (item: ResearchNavItem) => void;
}

function NotebookFolderToggle({
  notebook,
  treeId,
  open,
  collapsed,
  onToggleOpen,
}: {
  notebook: ResearchNotebookGroup;
  treeId: string;
  open: boolean;
  collapsed: boolean;
  onToggleOpen: () => void;
}) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={treeId}
      title={notebook.title}
      onClick={onToggleOpen}
      className={cn(
        "flex cursor-pointer items-center rounded-md border-0 transition-colors duration-150",
        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        collapsed
          ? "mx-auto size-8 justify-center bg-foreground/[0.04] p-0 hover:bg-foreground/[0.07]"
          : "h-8 w-full gap-2 bg-foreground/[0.04] px-2 text-left hover:bg-foreground/[0.07]",
      )}
    >
      <span className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground">
        {notebook.icon ?? <Folder size={15} strokeWidth={1.6} aria-hidden="true" />}
      </span>
      {!collapsed ? (
        <>
          <span className="min-w-0 flex-1 truncate font-medium text-foreground">
            {notebook.title}
          </span>
          <ChevronUp
            size={13}
            strokeWidth={1.7}
            aria-hidden="true"
            className={cn(
              "shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
              !open && "rotate-180",
            )}
          />
        </>
      ) : null}
    </button>
  );
}

function ResearchNotebookSection(p: ResearchNotebookSectionProps) {
  if (!p.notebook) return null;
  const treeId = `rsb-tree-${p.sectionId}`;
  const regionName = p.notebook.label ?? p.labels.notebookRegionLabel;

  return (
    <section
      aria-label={`${regionName} ${p.sectionId}`}
      className="flex flex-col gap-1 border-t border-border/70 pt-3.5"
    >
      {!p.collapsed && p.notebook.label ? (
        <span className="px-2 text-xs leading-4 font-medium text-muted-foreground">
          {p.notebook.label}
        </span>
      ) : null}
      <NotebookFolderToggle
        notebook={p.notebook}
        treeId={treeId}
        open={p.open}
        collapsed={p.collapsed}
        onToggleOpen={p.onToggleOpen}
      />
      {!p.collapsed && p.open ? (
        <motion.div
          id={treeId}
          data-rsb-tree=""
          initial={p.reducedMotion ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
          className="flex flex-col gap-[1px] pt-0.5"
        >
          {p.items.map((item, idx) => (
            <NotebookTreeRow
              key={item.id}
              sectionId={p.sectionId}
              item={item}
              active={p.currentId === item.id}
              isLast={idx === p.items.length - 1}
              reducedMotion={p.reducedMotion}
              onSelect={() => p.onSelectItem(item)}
            />
          ))}
        </motion.div>
      ) : null}
    </section>
  );
}
function SourcesSummaryRow({
  sources,
  labels,
}: {
  sources: ResearchSourcesSummary;
  labels: ResearchSidebarLabels;
}) {
  const apps = (sources.apps ?? []).slice(0, 4);
  const text = sources.label ?? labels.sourcesUnit(sources.count);
  const content = (
    <>
      <span className="flex items-center gap-1">
        {apps.map((app) => (
          <span
            key={app.id}
            title={app.label}
            className="inline-flex size-6 items-center justify-center rounded-md bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)]"
          >
            <ResearchSourceGlyph tone={app.tone} icon={app.icon} />
          </span>
        ))}
      </span>
      <span className="ml-auto inline-flex items-center gap-0.5 text-xs text-muted-foreground tabular-nums">
        <span>{text}</span>
        <ChevronRight size={13} strokeWidth={1.6} aria-hidden="true" />
      </span>
    </>
  );

  if (sources.onClick) {
    return (
      <button
        type="button"
        onClick={sources.onClick}
        className="mb-1 flex h-10 w-full cursor-pointer items-center gap-2 rounded-md border-0 border-b border-border/70 bg-transparent px-2 text-left transition-colors hover:bg-accent/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        {content}
      </button>
    );
  }
  return (
    <div className="mb-1 flex h-10 w-full items-center gap-2 border-b border-border/70 px-2">
      {content}
    </div>
  );
}

interface ResearchFootCardProps {
  sources?: ResearchSourcesSummary;
  model?: ResearchModelOption;
  deepResearch?: boolean;
  showDeepResearch: boolean;
  surface: ResearchSidebarSurface;
  collapsed: boolean;
  labels: ResearchSidebarLabels;
  onToggleDeepResearch: () => void;
}

function ModelTriggerBtn({ model, collapsed }: { model: ResearchModelOption; collapsed: boolean }) {
  return (
    <button
      type="button"
      title={model.name}
      aria-label={collapsed ? model.name : undefined}
      onClick={model.onClick}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 rounded-md border-0 bg-transparent text-[13px] font-medium text-foreground transition-colors hover:bg-accent/70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
        collapsed ? "size-8 justify-center p-0" : "h-7 min-w-0 px-1.5",
      )}
    >
      <span className="inline-flex size-3.5 shrink-0 items-center justify-center text-muted-foreground">
        <ResearchSourceGlyph tone="brand" icon={model.logo} />
      </span>
      {!collapsed ? (
        <>
          <span className="truncate">{model.name}</span>
          <ChevronDown
            size={12}
            strokeWidth={1.7}
            aria-hidden="true"
            className="text-muted-foreground"
          />
        </>
      ) : null}
    </button>
  );
}

function DeepResearchControl({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1.5 pr-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      <button
        type="button"
        role="switch"
        aria-label={label}
        aria-checked={checked}
        onClick={onToggle}
        className={rsbSwitchTrackClass(checked)}
      >
        <span aria-hidden="true" className={rsbSwitchThumbClass(checked)} />
      </button>
    </div>
  );
}

function ResearchFootCard(p: ResearchFootCardProps) {
  if (!p.sources && !p.model && !p.showDeepResearch) return null;
  return (
    <div className={rsbFootCardClass(p.surface, p.collapsed)}>
      {!p.collapsed && p.sources ? (
        <SourcesSummaryRow sources={p.sources} labels={p.labels} />
      ) : null}
      <div className="flex h-8 items-center justify-between gap-2 px-1">
        {p.model ? <ModelTriggerBtn model={p.model} collapsed={p.collapsed} /> : null}
        {!p.collapsed && p.showDeepResearch ? (
          <DeepResearchControl
            checked={Boolean(p.deepResearch)}
            label={p.labels.deepResearchLabel}
            onToggle={p.onToggleDeepResearch}
          />
        ) : null}
      </div>
    </div>
  );
}

function ResearchAvatar({ user }: { user: ResearchUser }) {
  if (user.avatar) {
    return (
      <img
        src={user.avatar}
        alt={user.name}
        className="size-8 shrink-0 rounded-full object-cover ring-1 ring-border"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-medium text-foreground ring-1 ring-border"
    >
      {researchUserInitials(user.name)}
    </span>
  );
}

function ResearchUserFooter({ user, collapsed }: { user: ResearchUser; collapsed: boolean }) {
  if (collapsed) {
    return (
      <div title={user.name} className="mx-auto flex items-center justify-center pt-0.5">
        <ResearchAvatar user={user} />
      </div>
    );
  }
  const inner = (
    <>
      <ResearchAvatar user={user} />
      <div className="min-w-0 flex-1 text-left">
        <p className="m-0 truncate text-[13px] leading-4 font-medium text-foreground">
          {user.name}
        </p>
        {user.detail ? (
          <p className="m-0 truncate text-xs leading-4 text-muted-foreground">{user.detail}</p>
        ) : null}
      </div>
      <ChevronsUpDown
        size={14}
        strokeWidth={1.6}
        aria-hidden="true"
        className="shrink-0 text-muted-foreground"
      />
    </>
  );
  if (user.onClick) {
    return (
      <button
        type="button"
        onClick={user.onClick}
        className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg border-0 bg-transparent px-1 py-1.5 transition-colors hover:bg-accent/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {inner}
      </button>
    );
  }
  return <div className="flex w-full items-center gap-2.5 px-1 py-1.5">{inner}</div>;
}
function ResearchHeader({
  brand,
  collapsed,
  labels,
  onToggleCollapse,
}: {
  brand: ResearchBrand;
  collapsed: boolean;
  labels: ResearchSidebarLabels;
  onToggleCollapse: () => void;
}) {
  return (
    <div className="flex h-8 shrink-0 items-center justify-between gap-1 pl-1">
      {!collapsed ? (
        <div className="flex min-w-0 flex-1 items-center gap-2 text-foreground">
          <ResearchBrandLogo logo={brand.logo} />
          <span className="truncate text-[17px] leading-6 font-medium tracking-[-0.02em]">
            {brand.name}
          </span>
        </div>
      ) : null}
      <button
        type="button"
        aria-expanded={!collapsed}
        aria-label={collapsed ? labels.expandLabel : labels.collapseLabel}
        title={collapsed ? labels.expandLabel : labels.collapseLabel}
        onClick={onToggleCollapse}
        className={cn(rsbElevatedBtnClass("md"), collapsed && "mx-auto size-8")}
      >
        <PanelLeft size={15} strokeWidth={1.6} aria-hidden="true" />
      </button>
    </div>
  );
}

interface ResearchStartRowProps {
  primary?: ResearchPrimaryAction;
  onSearch?: () => void;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: ResearchSidebarLabels;
}

function ResearchStartRow(p: ResearchStartRowProps) {
  if (!p.primary && (!p.onSearch || p.collapsed)) return null;
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      {p.primary ? (
        <button
          type="button"
          aria-label={p.collapsed ? p.primary.label : undefined}
          title={p.primary.label}
          onClick={p.primary.onClick}
          className={rsbPrimaryBtnClass(p.collapsed)}
        >
          <ResearchPixelMark
            tone="primary"
            busy={Boolean(p.primary.busy)}
            reducedMotion={p.reducedMotion}
          />
          {!p.collapsed ? (
            <>
              <span className="min-w-0 flex-1 truncate text-left">{p.primary.label}</span>
              {p.primary.shortcut ? (
                <span className="shrink-0 text-[11px] font-medium text-primary-foreground/60">
                  {p.primary.shortcut}
                </span>
              ) : null}
            </>
          ) : null}
        </button>
      ) : null}
      {!p.collapsed && p.onSearch ? (
        <button
          type="button"
          aria-label={p.labels.searchLabel}
          title={p.labels.searchLabel}
          onClick={p.onSearch}
          className={rsbElevatedBtnClass("lg")}
        >
          <Search size={15} strokeWidth={1.6} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
interface ResearchInteractiveState {
  currentId: string | undefined;
  collapsed: boolean;
  notebookOpen: boolean;
  deepResearch: boolean;
  selectNav: (item: ResearchNavItem) => void;
  selectNotebook: (item: ResearchNavItem) => void;
  selectHistory: (item: ResearchHistoryItem) => void;
  toggleCollapse: () => void;
  toggleNotebook: () => void;
  toggleDeepResearch: () => void;
}

const useResearchReducedMotion = (): boolean => Boolean(useReducedMotion());

const resolveResearchInitials = (
  props: ResearchSidebarBaseProps,
  navItems: readonly ResearchNavItem[],
  notebookItems: readonly ResearchNavItem[],
  historyItems: readonly ResearchHistoryItem[],
) => ({
  current: props.defaultCurrent ?? notebookItems[0]?.id ?? navItems[0]?.id ?? historyItems[0]?.id,
  notebookOpen: props.notebook?.defaultOpen ?? true,
  deepResearch: props.defaultDeepResearch ?? true,
});

function useResearchSidebarState(
  props: ResearchSidebarBaseProps,
  navItems: readonly ResearchNavItem[],
  notebookItems: readonly ResearchNavItem[],
  historyItems: readonly ResearchHistoryItem[],
): ResearchInteractiveState {
  const init = resolveResearchInitials(props, navItems, notebookItems, historyItems);
  const [innerCurrent, setInnerCurrent] = useState<string | undefined>(init.current);
  const [innerCollapsed, setInnerCollapsed] = useState<boolean>(Boolean(props.defaultCollapsed));
  const [notebookOpen, setNotebookOpen] = useState<boolean>(init.notebookOpen);
  const [innerDeep, setInnerDeep] = useState<boolean>(init.deepResearch);

  const currentId = props.current ?? innerCurrent;
  const collapsed = props.collapsed ?? innerCollapsed;
  const deepResearch = props.deepResearch ?? innerDeep;

  const pick = (id: string, kind: "nav" | "notebook" | "history", label: string) => {
    if (props.current === undefined) setInnerCurrent(id);
    props.onSelect?.(id, { kind, label });
  };

  return {
    currentId,
    collapsed,
    notebookOpen,
    deepResearch,
    selectNav: (item) => pick(item.id, "nav", item.label),
    selectNotebook: (item) => pick(item.id, "notebook", item.label),
    selectHistory: (item) => pick(item.id, "history", item.label),
    toggleCollapse: () => {
      const next = !collapsed;
      if (props.collapsed === undefined) setInnerCollapsed(next);
      props.onCollapsedChange?.(next);
    },
    toggleNotebook: () => setNotebookOpen((prev) => !prev),
    toggleDeepResearch: () => {
      const next = !deepResearch;
      if (props.deepResearch === undefined) setInnerDeep(next);
      props.onDeepResearchChange?.(next);
    },
  };
}
const EMPTY_RSB_NAV: readonly ResearchNavItem[] = [];
const FALLBACK_RSB_BRAND: ResearchBrand = { name: "深研工作台" };

const pickResearchAsideAttrs = (
  props: ResearchSidebarProps<unknown>,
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
    brand: _br,
    primary: _pr,
    onSearch: _os,
    nav: _nv,
    notebook: _nb,
    history: _hi,
    sources: _so,
    model: _mo,
    deepResearch: _dr,
    defaultDeepResearch: _ddr,
    onDeepResearchChange: _odrc,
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

interface ResolvedResearchBundle {
  brand: ResearchBrand;
  primary?: ResearchPrimaryAction;
  navItems: readonly ResearchNavItem[];
  notebook?: ResearchNotebookGroup;
  notebookItems: readonly ResearchNavItem[];
  history?: ResearchHistoryGroup;
  historyItems: readonly ResearchHistoryItem[];
  sources?: ResearchSourcesSummary;
  model?: ResearchModelOption;
  user?: ResearchUser;
}

const resolveResearchTop = <TSource,>(
  props: ResearchSidebarProps<TSource>,
  adapted: ResearchSidebarData | undefined,
) => ({
  brand: props.brand ?? adapted?.brand ?? FALLBACK_RSB_BRAND,
  primary: props.primary ?? adapted?.primary,
  notebook: props.notebook ?? adapted?.notebook,
  history: props.history ?? adapted?.history,
});

const resolveResearchBottom = <TSource,>(
  props: ResearchSidebarProps<TSource>,
  adapted: ResearchSidebarData | undefined,
) => ({
  sources: props.sources ?? adapted?.sources,
  model: props.model ?? adapted?.model,
  user: props.user ?? adapted?.user,
});

const resolveResearchBundle = <TSource,>(
  props: ResearchSidebarProps<TSource>,
  adapted: ResearchSidebarData | undefined,
): ResolvedResearchBundle => {
  const top = resolveResearchTop(props, adapted);
  const rawNav = props.nav ?? adapted?.nav ?? EMPTY_RSB_NAV;
  const deduped = dedupeResearchAll(rawNav, top.notebook?.items ?? [], top.history?.items ?? []);
  return { ...top, ...deduped, ...resolveResearchBottom(props, adapted) };
};

interface ResearchBodyProps {
  asideId: string;
  bundle: ResolvedResearchBundle;
  surface: ResearchSidebarSurface;
  reducedMotion: boolean;
  showDeepResearch: boolean;
  labels: ResearchSidebarLabels;
  onSearch?: () => void;
  state: ReturnType<typeof useResearchSidebarState>;
}

function ResearchScrollArea(p: ResearchBodyProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto pb-1">
      <ResearchPrimaryNav
        navId={p.asideId}
        items={p.bundle.navItems}
        currentId={p.state.currentId}
        collapsed={p.state.collapsed}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
        onSelectNav={p.state.selectNav}
      />
      <ResearchNotebookSection
        sectionId={p.asideId}
        notebook={p.bundle.notebook}
        items={p.bundle.notebookItems}
        currentId={p.state.currentId}
        open={p.state.notebookOpen}
        collapsed={p.state.collapsed}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
        onToggleOpen={p.state.toggleNotebook}
        onSelectItem={p.state.selectNotebook}
      />
      <ResearchHistorySection
        sectionId={p.asideId}
        history={p.bundle.history}
        items={p.bundle.historyItems}
        currentId={p.state.currentId}
        collapsed={p.state.collapsed}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
        onSelectHistory={p.state.selectHistory}
      />
    </div>
  );
}

function ResearchSidebarBody(p: ResearchBodyProps) {
  return (
    <>
      <ResearchHeader
        brand={p.bundle.brand}
        collapsed={p.state.collapsed}
        labels={p.labels}
        onToggleCollapse={p.state.toggleCollapse}
      />
      <ResearchStartRow
        primary={p.bundle.primary}
        onSearch={p.onSearch}
        collapsed={p.state.collapsed}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
      />
      <ResearchScrollArea {...p} />
      <div className="flex shrink-0 flex-col gap-2">
        <ResearchFootCard
          sources={p.bundle.sources}
          model={p.bundle.model}
          deepResearch={p.state.deepResearch}
          showDeepResearch={p.showDeepResearch}
          surface={p.surface}
          collapsed={p.state.collapsed}
          labels={p.labels}
          onToggleDeepResearch={p.state.toggleDeepResearch}
        />
        {p.bundle.user ? (
          <ResearchUserFooter user={p.bundle.user} collapsed={p.state.collapsed} />
        ) : null}
      </div>
    </>
  );
}

const hasDeepResearchControl = (props: ResearchSidebarProps<unknown>): boolean =>
  props.onDeepResearchChange !== undefined ||
  props.deepResearch !== undefined ||
  props.defaultDeepResearch !== undefined;

const isResearchBundleEmpty = (bundle: ResolvedResearchBundle): boolean =>
  bundle.navItems.length === 0 &&
  bundle.notebookItems.length === 0 &&
  bundle.historyItems.length === 0;

function useResearchSidebarSetup<TSource>(props: ResearchSidebarProps<TSource>) {
  const asideId = useId();
  const bundle = resolveResearchBundle(props, useAdaptedData<ResearchSidebarData, TSource>(props));
  const surface = props.surface ?? "clean";
  const reducedMotion = useResearchReducedMotion();
  const state = useResearchSidebarState(
    props,
    bundle.navItems,
    bundle.notebookItems,
    bundle.historyItems,
  );
  const labels = useMemo(
    () => ({ ...DEFAULT_RESEARCH_SIDEBAR_LABELS, ...props.labels }),
    [props.labels],
  );
  return { asideId, bundle, surface, reducedMotion, state, labels };
}

export function ResearchSidebar<TSource = ResearchSidebarData>(
  props: ResearchSidebarProps<TSource>,
) {
  const { asideId, bundle, surface, reducedMotion, state, labels } = useResearchSidebarSetup(props);
  const rawProps = props as ResearchSidebarProps<unknown>;

  return (
    <aside
      aria-label={props.label ?? `${bundle.brand.name} ${labels.sidebarLabel} ${asideId}`}
      data-collapsed={state.collapsed ? "true" : undefined}
      data-surface={surface}
      className={rsbRootClass(state.collapsed, surface, props.className)}
      {...pickResearchAsideAttrs(rawProps)}
    >
      <DataState
        status={resolveDataStatus(props.status, isResearchBundleEmpty(bundle))}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
        className="flex min-h-0 flex-1 flex-col gap-3"
      >
        <ResearchSidebarBody
          asideId={asideId}
          bundle={bundle}
          surface={surface}
          reducedMotion={reducedMotion}
          showDeepResearch={hasDeepResearchControl(rawProps)}
          labels={labels}
          onSearch={props.onSearch}
          state={state}
        />
      </DataState>
    </aside>
  );
}
