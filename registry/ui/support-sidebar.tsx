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
  AtSign,
  ChevronDown,
  ChevronsLeft,
  CircleDot,
  Clock,
  Globe,
  Hourglass,
  Inbox,
  MessageSquare,
  Phone,
  Search,
  Settings,
  User,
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

export const spsRootClass = (
  collapsed: boolean,
  surface: SupportSidebarSurface,
  className?: string,
): string =>
  cn(
    "relative flex h-full shrink-0 flex-col gap-3.5 overflow-hidden rounded-[14px] bg-card p-3 text-[13px] leading-5 text-foreground antialiased",
    "transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
    collapsed ? "w-14" : "w-[272px]",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.12)]",
    className,
  );

export const spsIconBtnClass = (elevated = false): string =>
  cn(
    "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center border-0 text-muted-foreground transition-colors duration-150",
    "hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    elevated
      ? "rounded-lg bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)] hover:bg-card"
      : "rounded-md bg-transparent",
  );

export const spsRowBtnClass = (
  active: boolean,
  collapsed: boolean,
  paddedTile = false,
  useMotionBg = false,
): string =>
  cn(
    "group relative flex cursor-pointer items-center rounded-lg border-0 text-[13px] leading-5 transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
    collapsed
      ? "mx-auto size-8 justify-center p-0"
      : paddedTile
        ? "h-8 w-full gap-2.5 pr-1.5 pl-1.5 text-left"
        : "h-8 w-full gap-2.5 pr-1.5 pl-2 text-left",
    active
      ? useMotionBg
        ? "bg-transparent font-medium text-foreground"
        : "bg-accent font-medium text-foreground"
      : "bg-transparent text-foreground hover:bg-accent/70",
  );

export const spsPresenceDotClass = (presence: SupportPresence): string => {
  const base = "absolute -right-0.5 -bottom-0.5 block size-2 rounded-full ring-[1.5px] ring-card";
  if (presence === "online") return `${base} bg-success`;
  if (presence === "away") return `${base} bg-warning`;
  return `${base} border-[1.5px] border-muted-foreground/45 bg-card`;
};

export const spsSlaCardClass = (clickable: boolean): string =>
  cn(
    "flex w-full flex-col gap-2 rounded-[10px] border-0 bg-secondary/65 px-3 pt-2.5 pb-3 text-left shadow-[inset_0_0_0_0.5px_var(--ui-border)] transition-colors",
    clickable && "cursor-pointer hover:bg-secondary",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  );

export const spsUserCardClass = (collapsed: boolean): string =>
  collapsed
    ? "mx-auto flex items-center justify-center"
    : "flex items-center gap-2.5 rounded-[10px] bg-card p-2 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]";
export type SupportSidebarSurface = "clean" | "classic";

export type SupportPresence = "online" | "away" | "offline";

export type SupportTileTone = "mail" | "chat" | "crm" | "phone" | "web";

export type SupportNavIcon =
  "inbox" | "user" | "mentions" | "chat" | "open" | "snoozed" | "waiting";

export interface SupportWorkspace {
  name: string;
  logo?: ReactNode;
}

export interface SupportPersonInfo {
  avatar?: string;
  presence?: string;
}

export interface SupportItem {
  id: string;
  label: string;
  icon?: SupportNavIcon | ReactNode;
  tile?: SupportTileTone;
  color?: string;
  person?: SupportPersonInfo;
  agent?: boolean;
  busy?: boolean;
  badge?: number | string;
  meta?: number | string;
  dot?: boolean;
  defaultOpen?: boolean;
  children?: readonly SupportItem[];
}

export interface SupportGroup {
  id: string;
  label: string;
  defaultOpen?: boolean;
  items: readonly SupportItem[];
}

export interface SupportSlaSummary {
  label: string;
  value?: string;
  onTime: number;
  atRisk?: number;
  breached?: number;
  onClick?: () => void;
}

export interface SupportUser {
  name: string;
  detail?: string;
  avatar?: string;
  onSettings?: () => void;
}

export interface SupportActiveMeta {
  kind: "nav" | "group" | "child";
  label: string;
}

export interface SupportSidebarData {
  workspace: SupportWorkspace;
  nav: readonly SupportItem[];
  groups?: readonly SupportGroup[];
  sla?: SupportSlaSummary;
  user?: SupportUser;
}

export interface SupportSidebarLabels extends DataStateLabels {
  sidebarLabel: string;
  primaryNavLabel: string;
  collapseLabel: string;
  expandLabel: string;
  searchLabel: string;
  unreadLabel: string;
  onlineLabel: string;
  awayLabel: string;
  offlineLabel: string;
  atRiskUnit: string;
  breachedUnit: string;
  toggleChildrenLabel: (name: string, open: boolean) => string;
  settingsLabel: string;
}

export interface SupportSidebarBaseProps
  extends Omit<ComponentProps<"aside">, "onSelect">, DataStatusProps {
  surface?: SupportSidebarSurface;
  workspace?: SupportWorkspace;
  onSearch?: () => void;
  nav?: readonly SupportItem[];
  groups?: readonly SupportGroup[];
  sla?: SupportSlaSummary;
  user?: SupportUser;
  current?: string;
  defaultCurrent?: string;
  onSelect?: (id: string, meta: SupportActiveMeta) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  label?: string;
  labels?: Partial<SupportSidebarLabels>;
}

export type SupportSidebarProps<TSource = SupportSidebarData> = SupportSidebarBaseProps &
  DataSourceProps<SupportSidebarData, TSource>;
const SPS_AGENT_MARK: readonly number[] = [1, 0, 1, 0, 1, 0, 1, 1, 1];

const DEFAULT_SUPPORT_SIDEBAR_LABELS: SupportSidebarLabels = {
  loading: "正在加载客服收件箱导航…",
  empty: "暂无客服队列数据",
  error: "客服导航加载失败",
  retry: "重试",
  sidebarLabel: "客服收件箱导航",
  primaryNavLabel: "核心队列",
  collapseLabel: "收起侧边栏",
  expandLabel: "展开侧边栏",
  searchLabel: "搜索工单与会话",
  unreadLabel: "有未读消息",
  onlineLabel: "在线",
  awayLabel: "离开",
  offlineLabel: "离线",
  atRiskUnit: "即将超时",
  breachedUnit: "已超时",
  toggleChildrenLabel: (name, open) => (open ? `收起${name}` : `展开${name}`),
  settingsLabel: "客服个人设置",
};

const VALID_PRESENCE = new Set<string>(["online", "away", "offline"]);

const parseSupportPresence = (value?: string): SupportPresence | null =>
  value && VALID_PRESENCE.has(value) ? (value as SupportPresence) : null;

const filterItems = (items: readonly SupportItem[], seen: Set<string>): SupportItem[] => {
  const out: SupportItem[] = [];
  for (const item of items) {
    if (!item.id || seen.has(item.id)) continue;
    seen.add(item.id);
    const children = item.children ? filterItems(item.children, seen) : undefined;
    out.push(children ? { ...item, children } : item);
  }
  return out;
};

const dedupeSupportMenu = (nav: readonly SupportItem[], groups: readonly SupportGroup[]) => {
  const itemSeen = new Set<string>();
  const groupSeen = new Set<string>();
  const cleanNav = filterItems(nav, itemSeen);
  const cleanGroups: SupportGroup[] = [];
  for (const group of groups) {
    if (!group.id || groupSeen.has(group.id)) continue;
    groupSeen.add(group.id);
    cleanGroups.push({ ...group, items: filterItems(group.items, itemSeen) });
  }
  return { navItems: cleanNav, groups: cleanGroups };
};

const clampSlaCount = (n?: number): number =>
  typeof n === "number" && Number.isFinite(n) && n > 0 ? Math.round(n) : 0;

const computeSlaSegments = (sla: SupportSlaSummary) => {
  const onTime = clampSlaCount(sla.onTime);
  const atRisk = clampSlaCount(sla.atRisk);
  const breached = clampSlaCount(sla.breached);
  const total = Math.max(1, onTime + atRisk + breached);
  return {
    onTime,
    atRisk,
    breached,
    onTimePct: (onTime / total) * 100,
    atRiskPct: (atRisk / total) * 100,
    breachedPct: (breached / total) * 100,
  };
};

const buildSupportItemAriaLabel = (item: SupportItem, labels: SupportSidebarLabels): string => {
  const parts = [item.label];
  const presence = parseSupportPresence(item.person?.presence);
  if (presence === "online") parts.push(labels.onlineLabel);
  else if (presence === "away") parts.push(labels.awayLabel);
  else if (presence === "offline") parts.push(labels.offlineLabel);
  if (item.dot) parts.push(labels.unreadLabel);
  if (item.badge !== undefined) parts.push(String(item.badge));
  else if (item.meta !== undefined) parts.push(String(item.meta));
  return parts.join("，");
};

const supportInitials = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed) return "客";
  const parts = trimmed.split(/\s+/);
  const [first, second] = parts;
  if (first && second) return `${first[0] ?? ""}${second[0] ?? ""}`.toUpperCase();
  return trimmed.slice(0, 2);
};
function SupportWorkspaceLogo({ logo }: { logo?: ReactNode }) {
  if (logo) return <>{logo}</>;
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="4.5" height="4.5" rx="1.2" fill="currentColor" />
      <rect x="8" y="1.5" width="4.5" height="4.5" rx="1.2" fill="currentColor" opacity="0.45" />
      <rect x="1.5" y="8" width="4.5" height="4.5" rx="1.2" fill="currentColor" opacity="0.7" />
      <rect x="8" y="8" width="4.5" height="4.5" rx="1.2" fill="currentColor" />
    </svg>
  );
}

function SupportAgentMark({ busy, reducedMotion }: { busy: boolean; reducedMotion: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-sps-agent=""
      data-busy={busy ? "true" : undefined}
      className="grid shrink-0 grid-cols-3 gap-[1.5px]"
    >
      {SPS_AGENT_MARK.map((lit, idx) => {
        const delay = (Math.floor(idx / 3) + (idx % 3)) * 0.13;
        if (!lit) return <span key={idx} className="block size-[3px] rounded-[0.75px]" />;
        if (!busy || reducedMotion) {
          return <span key={idx} className="block size-[3px] rounded-[0.75px] bg-palette-blue" />;
        }
        return (
          <motion.span
            key={idx}
            animate={{ opacity: [0.28, 1, 0.28] }}
            transition={{ duration: 1.25, repeat: Infinity, delay, ease: "easeInOut" }}
            className="block size-[3px] rounded-[0.75px] bg-palette-blue"
          />
        );
      })}
    </span>
  );
}

function SupportChannelGlyph({ tone }: { tone: SupportTileTone }) {
  if (tone === "mail") {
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
  if (tone === "chat") {
    return (
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <circle cx="4" cy="4" r="1.7" fill="var(--ui-palette-cyan)" />
        <circle cx="8" cy="4" r="1.7" fill="var(--ui-palette-green)" />
        <circle cx="4" cy="8" r="1.7" fill="var(--ui-palette-pink)" />
        <circle cx="8" cy="8" r="1.7" fill="var(--ui-palette-amber)" />
      </svg>
    );
  }
  if (tone === "crm") {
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
  if (tone === "phone")
    return <Phone size={11} strokeWidth={1.9} aria-hidden="true" className="text-palette-green" />;
  return <Globe size={11} strokeWidth={1.9} aria-hidden="true" className="text-palette-blue" />;
}

function SupportIconGlyph({ icon }: { icon?: SupportNavIcon | ReactNode }) {
  if (isValidElement(icon)) return icon;
  const p = { size: 15, strokeWidth: 1.6, "aria-hidden": true as const };
  if (icon === "user") return <User {...p} />;
  if (icon === "mentions") return <AtSign {...p} />;
  if (icon === "chat") return <MessageSquare {...p} />;
  if (icon === "open") return <CircleDot {...p} />;
  if (icon === "snoozed") return <Clock {...p} />;
  if (icon === "waiting") return <Hourglass {...p} />;
  return <Inbox {...p} />;
}

function SupportPersonLeading({ item }: { item: SupportItem }) {
  const presence = parseSupportPresence(item.person?.presence);
  return (
    <span className="relative inline-flex size-5 shrink-0 items-center justify-center">
      {item.person?.avatar ? (
        <img
          src={item.person.avatar}
          alt=""
          className="size-5 rounded-full object-cover ring-1 ring-border"
        />
      ) : (
        <span
          aria-hidden="true"
          className="inline-flex size-5 items-center justify-center rounded-full bg-secondary text-[10px] font-medium text-foreground ring-1 ring-border"
        >
          {supportInitials(item.label)}
        </span>
      )}
      {presence ? (
        <span
          aria-hidden="true"
          data-presence={presence}
          className={spsPresenceDotClass(presence)}
        />
      ) : null}
    </span>
  );
}

function SupportRowLeading({
  item,
  active,
  reducedMotion,
}: {
  item: SupportItem;
  active: boolean;
  reducedMotion: boolean;
}) {
  if (item.person) return <SupportPersonLeading item={item} />;
  if (item.tile) {
    return (
      <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-[6px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]">
        <SupportChannelGlyph tone={item.tile} />
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex size-4 shrink-0 items-center justify-center",
        active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
      )}
    >
      {item.agent ? (
        <SupportAgentMark busy={Boolean(item.busy)} reducedMotion={reducedMotion} />
      ) : (
        <SupportIconGlyph icon={item.icon} />
      )}
    </span>
  );
}
function SupportActivePill({ show, layoutKey }: { show: boolean; layoutKey: string }) {
  if (!show) return null;
  return (
    <motion.span
      aria-hidden="true"
      layoutId={layoutKey}
      transition={{ type: "spring", stiffness: 440, damping: 34 }}
      className="pointer-events-none absolute inset-0 rounded-lg bg-accent"
    />
  );
}

function SupportRowTwistBtn({
  open,
  ariaLabel,
  onClick,
}: {
  open: boolean;
  ariaLabel: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label={ariaLabel}
      onClick={onClick}
      className="absolute right-1 z-20 inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
    >
      <ChevronDown
        size={12}
        strokeWidth={1.7}
        aria-hidden="true"
        className={cn(
          "transition-transform duration-200 motion-reduce:transition-none",
          !open && "-rotate-90",
        )}
      />
    </button>
  );
}

function SupportRowTrailing({ item }: { item: SupportItem }) {
  if (item.badge !== undefined) {
    return (
      <span className="relative z-10 inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-info-soft px-1.5 text-xs leading-none font-medium text-info tabular-nums">
        {item.badge}
      </span>
    );
  }
  if (item.dot) {
    return (
      <span
        aria-hidden="true"
        data-unread-dot=""
        className="relative z-10 mr-1 size-[7px] shrink-0 rounded-full bg-destructive"
      />
    );
  }
  if (item.meta !== undefined) {
    return (
      <span className="relative z-10 shrink-0 pr-1 text-xs leading-4 text-muted-foreground tabular-nums">
        {item.meta}
      </span>
    );
  }
  return null;
}

interface SupportItemRowProps {
  asideId: string;
  item: SupportItem;
  active: boolean;
  collapsed: boolean;
  reducedMotion: boolean;
  treeOpen?: boolean;
  hasChildren: boolean;
  labels: SupportSidebarLabels;
  onSelect: () => void;
  onToggleTree?: () => void;
}

function SupportRowContent({
  item,
  active,
  collapsed,
  reducedMotion,
}: {
  item: SupportItem;
  active: boolean;
  collapsed: boolean;
  reducedMotion: boolean;
}) {
  return (
    <>
      <span className="relative z-10 inline-flex shrink-0 items-center">
        <SupportRowLeading item={item} active={active} reducedMotion={reducedMotion} />
      </span>
      {!collapsed ? (
        <>
          <span className="relative z-10 min-w-0 flex-1 truncate">{item.label}</span>
          <SupportRowTrailing item={item} />
        </>
      ) : null}
    </>
  );
}

function SupportItemRow(p: SupportItemRowProps) {
  const paddedTile = Boolean(p.item.tile || p.item.person);
  const twistHandler = !p.collapsed && p.hasChildren ? p.onToggleTree : undefined;
  const useMotionBg = p.active && !p.collapsed && !p.reducedMotion;
  return (
    <div className="relative flex items-center">
      <button
        type="button"
        aria-current={p.active ? "page" : undefined}
        aria-label={buildSupportItemAriaLabel(p.item, p.labels)}
        title={p.item.label}
        onClick={p.onSelect}
        className={cn(
          spsRowBtnClass(p.active, p.collapsed, paddedTile, useMotionBg),
          twistHandler && "pr-8",
        )}
      >
        <SupportActivePill show={useMotionBg} layoutKey={`sps-active-${p.asideId}`} />
        <SupportRowContent
          item={p.item}
          active={p.active}
          collapsed={p.collapsed}
          reducedMotion={p.reducedMotion}
        />
      </button>
      {twistHandler ? (
        <SupportRowTwistBtn
          open={Boolean(p.treeOpen)}
          ariaLabel={p.labels.toggleChildrenLabel(p.item.label, Boolean(p.treeOpen))}
          onClick={twistHandler}
        />
      ) : null}
    </div>
  );
}

function SupportTreeBranch({
  asideId,
  child,
  active,
  isLast,
  reducedMotion,
  labels,
  onSelect,
}: {
  asideId: string;
  child: SupportItem;
  active: boolean;
  isLast: boolean;
  reducedMotion: boolean;
  labels: SupportSidebarLabels;
  onSelect: () => void;
}) {
  return (
    <div className="relative pl-7">
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-0 left-3.5 w-px bg-border",
          isLast ? "h-4" : "bottom-0",
        )}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 left-3.5 size-2 rounded-bl-[6px] border-b border-l border-border"
      />
      <SupportItemRow
        asideId={asideId}
        item={child}
        active={active}
        collapsed={false}
        reducedMotion={reducedMotion}
        hasChildren={false}
        labels={labels}
        onSelect={onSelect}
      />
    </div>
  );
}

function SupportTreeChildren({
  asideId,
  childrenItems,
  currentId,
  reducedMotion,
  labels,
  onSelectChild,
}: {
  asideId: string;
  childrenItems: readonly SupportItem[];
  currentId: string | undefined;
  reducedMotion: boolean;
  labels: SupportSidebarLabels;
  onSelectChild: (child: SupportItem) => void;
}) {
  return (
    <motion.div
      data-sps-tree=""
      initial={reducedMotion ? false : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
      className="flex flex-col gap-[1px]"
    >
      {childrenItems.map((child, idx) => (
        <SupportTreeBranch
          key={child.id}
          asideId={asideId}
          child={child}
          active={currentId === child.id}
          isLast={idx === childrenItems.length - 1}
          reducedMotion={reducedMotion}
          labels={labels}
          onSelect={() => onSelectChild(child)}
        />
      ))}
    </motion.div>
  );
}

interface SupportItemListProps {
  asideId: string;
  items: readonly SupportItem[];
  kind: "nav" | "group";
  currentId: string | undefined;
  collapsed: boolean;
  reducedMotion: boolean;
  openTreeIds: ReadonlySet<string>;
  labels: SupportSidebarLabels;
  onSelect: (item: SupportItem, kind: "nav" | "group" | "child") => void;
  onToggleTree: (id: string) => void;
}

function SupportItemList(p: SupportItemListProps) {
  return (
    <div className="flex flex-col gap-[1px]">
      {p.items.map((item) => {
        const kids = item.children ?? [];
        const hasKids = kids.length > 0;
        const treeOpen = p.openTreeIds.has(item.id);
        return (
          <div key={item.id} className="flex flex-col">
            <SupportItemRow
              asideId={p.asideId}
              item={item}
              active={p.currentId === item.id}
              collapsed={p.collapsed}
              reducedMotion={p.reducedMotion}
              treeOpen={treeOpen}
              hasChildren={hasKids}
              labels={p.labels}
              onSelect={() => p.onSelect(item, p.kind)}
              onToggleTree={hasKids ? () => p.onToggleTree(item.id) : undefined}
            />
            {!p.collapsed && hasKids && treeOpen ? (
              <SupportTreeChildren
                asideId={p.asideId}
                childrenItems={kids}
                currentId={p.currentId}
                reducedMotion={p.reducedMotion}
                labels={p.labels}
                onSelectChild={(child) => p.onSelect(child, "child")}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
interface SupportGroupSectionProps {
  asideId: string;
  group: SupportGroup;
  open: boolean;
  currentId: string | undefined;
  collapsed: boolean;
  reducedMotion: boolean;
  openTreeIds: ReadonlySet<string>;
  labels: SupportSidebarLabels;
  onToggleGroup: (id: string) => void;
  onSelect: (item: SupportItem, kind: "nav" | "group" | "child") => void;
  onToggleTree: (id: string) => void;
}

function SupportGroupSection(p: SupportGroupSectionProps) {
  if (p.group.items.length === 0) return null;
  const panelId = `sps-grp-${p.asideId}-${p.group.id}`;
  return (
    <section aria-label={`${p.group.label} ${p.asideId}`} className="flex flex-col gap-0.5">
      {!p.collapsed ? (
        <button
          type="button"
          aria-expanded={p.open}
          aria-controls={panelId}
          onClick={() => p.onToggleGroup(p.group.id)}
          className="flex h-7 w-full cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-2 text-left text-xs leading-4 font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          <span>{p.group.label}</span>
          <ChevronDown
            size={12}
            strokeWidth={1.7}
            aria-hidden="true"
            className={cn(
              "transition-transform duration-200 motion-reduce:transition-none",
              !p.open && "-rotate-90",
            )}
          />
        </button>
      ) : null}
      {p.collapsed || p.open ? (
        <motion.div
          id={panelId}
          initial={p.reducedMotion ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
        >
          <SupportItemList
            asideId={p.asideId}
            items={p.group.items}
            kind="group"
            currentId={p.currentId}
            collapsed={p.collapsed}
            reducedMotion={p.reducedMotion}
            openTreeIds={p.openTreeIds}
            labels={p.labels}
            onSelect={p.onSelect}
            onToggleTree={p.onToggleTree}
          />
        </motion.div>
      ) : null}
    </section>
  );
}
interface SupportHeaderProps {
  workspace: SupportWorkspace;
  onSearch?: () => void;
  collapsed: boolean;
  labels: SupportSidebarLabels;
  onToggleCollapse: () => void;
}

function SupportHeader(p: SupportHeaderProps) {
  return (
    <div className="flex h-8 shrink-0 items-center justify-between gap-1">
      {!p.collapsed ? (
        <div className="flex min-w-0 flex-1 items-center gap-2 pl-0.5">
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-primary text-primary-foreground">
            <SupportWorkspaceLogo logo={p.workspace.logo} />
          </span>
          <span className="truncate text-[15px] leading-5 font-medium tracking-[-0.01em] text-foreground">
            {p.workspace.name}
          </span>
        </div>
      ) : null}
      <div
        className={cn("flex shrink-0 items-center gap-1", p.collapsed && "w-full justify-center")}
      >
        {!p.collapsed && p.onSearch ? (
          <button
            type="button"
            aria-label={p.labels.searchLabel}
            title={p.labels.searchLabel}
            onClick={p.onSearch}
            className={spsIconBtnClass(false)}
          >
            <Search size={15} strokeWidth={1.6} aria-hidden="true" />
          </button>
        ) : null}
        <button
          type="button"
          aria-expanded={!p.collapsed}
          aria-label={p.collapsed ? p.labels.expandLabel : p.labels.collapseLabel}
          title={p.collapsed ? p.labels.expandLabel : p.labels.collapseLabel}
          onClick={p.onToggleCollapse}
          className={cn(spsIconBtnClass(true), p.collapsed && "size-8")}
        >
          <ChevronsLeft
            size={14}
            strokeWidth={1.7}
            aria-hidden="true"
            className={cn(
              "transition-transform duration-200 motion-reduce:transition-none",
              p.collapsed && "-scale-x-100",
            )}
          />
        </button>
      </div>
    </div>
  );
}

function SlaProgressTrack({
  seg,
  reducedMotion,
}: {
  seg: ReturnType<typeof computeSlaSegments>;
  reducedMotion: boolean;
}) {
  const anim = reducedMotion ? false : { scaleX: 0 };
  const tr = { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const };
  return (
    <div
      aria-hidden="true"
      data-sla-bar=""
      className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full bg-foreground/[0.06]"
    >
      {seg.onTime > 0 ? (
        <motion.span
          initial={anim}
          animate={{ scaleX: 1 }}
          transition={tr}
          style={{ width: `${seg.onTimePct.toFixed(2)}%`, transformOrigin: "left" }}
          className="h-full rounded-full bg-palette-blue"
        />
      ) : null}
      {seg.atRisk > 0 ? (
        <motion.span
          initial={anim}
          animate={{ scaleX: 1 }}
          transition={{ ...tr, delay: 0.08 }}
          style={{ width: `${seg.atRiskPct.toFixed(2)}%`, transformOrigin: "left" }}
          className="h-full rounded-full bg-palette-pink/45"
        />
      ) : null}
      {seg.breached > 0 ? (
        <motion.span
          initial={anim}
          animate={{ scaleX: 1 }}
          transition={{ ...tr, delay: 0.14 }}
          style={{ width: `${seg.breachedPct.toFixed(2)}%`, transformOrigin: "left" }}
          className="h-full rounded-full bg-palette-pink"
        />
      ) : null}
    </div>
  );
}

function SlaLegend({
  atRisk,
  breached,
  labels,
}: {
  atRisk: number;
  breached: number;
  labels: SupportSidebarLabels;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs leading-4 text-muted-foreground tabular-nums">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-palette-pink/55" />
        <span>
          {atRisk.toLocaleString("zh-CN")} {labels.atRiskUnit}
        </span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-palette-pink" />
        <span>
          {breached.toLocaleString("zh-CN")} {labels.breachedUnit}
        </span>
      </span>
    </div>
  );
}

function SupportSlaCard({
  sla,
  reducedMotion,
  labels,
}: {
  sla: SupportSlaSummary;
  reducedMotion: boolean;
  labels: SupportSidebarLabels;
}) {
  const seg = computeSlaSegments(sla);
  const inner = (
    <>
      <div className="flex items-baseline justify-between gap-2 text-[13px] leading-5">
        <span className="truncate font-medium text-foreground">{sla.label}</span>
        {sla.value ? (
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{sla.value}</span>
        ) : null}
      </div>
      <SlaProgressTrack seg={seg} reducedMotion={reducedMotion} />
      <SlaLegend atRisk={seg.atRisk} breached={seg.breached} labels={labels} />
    </>
  );

  if (sla.onClick) {
    return (
      <button
        type="button"
        data-sla-card=""
        onClick={sla.onClick}
        className={spsSlaCardClass(true)}
      >
        {inner}
      </button>
    );
  }
  return (
    <div data-sla-card="" className={spsSlaCardClass(false)}>
      {inner}
    </div>
  );
}

function SupportAvatar({ user }: { user: SupportUser }) {
  if (user.avatar) {
    return (
      <img
        src={user.avatar}
        alt={user.name}
        className="size-8 shrink-0 rounded-lg object-cover ring-1 ring-border"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-xs font-medium text-foreground ring-1 ring-border"
    >
      {supportInitials(user.name)}
    </span>
  );
}

function SupportUserCard({
  user,
  collapsed,
  labels,
}: {
  user: SupportUser;
  collapsed: boolean;
  labels: SupportSidebarLabels;
}) {
  if (collapsed) {
    return (
      <div title={user.name} className={spsUserCardClass(true)}>
        <SupportAvatar user={user} />
      </div>
    );
  }
  return (
    <div className={spsUserCardClass(false)}>
      <SupportAvatar user={user} />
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
          className={spsIconBtnClass(false)}
        >
          <Settings size={15} strokeWidth={1.6} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
interface SupportInteractiveState {
  currentId: string | undefined;
  collapsed: boolean;
  openGroupIds: ReadonlySet<string>;
  openTreeIds: ReadonlySet<string>;
  selectItem: (item: SupportItem, kind: "nav" | "group" | "child") => void;
  toggleCollapse: () => void;
  toggleGroup: (id: string) => void;
  toggleTree: (id: string) => void;
}

const useSupportReducedMotion = (): boolean => Boolean(useReducedMotion());

const buildInitialSets = (nav: readonly SupportItem[], groups: readonly SupportGroup[]) => {
  const openGroups = new Set<string>();
  const openTrees = new Set<string>();
  const collectTrees = (items: readonly SupportItem[]) => {
    for (const item of items) {
      if (item.children && item.children.length > 0 && item.defaultOpen !== false) {
        openTrees.add(item.id);
      }
    }
  };
  collectTrees(nav);
  for (const g of groups) {
    if (g.defaultOpen !== false) openGroups.add(g.id);
    collectTrees(g.items);
  }
  return { openGroups, openTrees };
};

const toggleSetId = (prev: Set<string>, id: string): Set<string> => {
  const next = new Set(prev);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
};

function useSupportSidebarState(
  props: SupportSidebarBaseProps,
  navItems: readonly SupportItem[],
  groups: readonly SupportGroup[],
): SupportInteractiveState {
  const initCurrent = props.defaultCurrent ?? navItems[0]?.id ?? groups[0]?.items[0]?.id;
  const [innerCurrent, setInnerCurrent] = useState<string | undefined>(initCurrent);
  const [innerCollapsed, setInnerCollapsed] = useState<boolean>(Boolean(props.defaultCollapsed));
  const [openGroupIds, setOpenGroupIds] = useState<Set<string>>(
    () => buildInitialSets(navItems, groups).openGroups,
  );
  const [openTreeIds, setOpenTreeIds] = useState<Set<string>>(
    () => buildInitialSets(navItems, groups).openTrees,
  );

  const currentId = props.current ?? innerCurrent;
  const collapsed = props.collapsed ?? innerCollapsed;

  return {
    currentId,
    collapsed,
    openGroupIds,
    openTreeIds,
    selectItem: (item, kind) => {
      if (props.current === undefined) setInnerCurrent(item.id);
      props.onSelect?.(item.id, { kind, label: item.label });
    },
    toggleCollapse: () => {
      const next = !collapsed;
      if (props.collapsed === undefined) setInnerCollapsed(next);
      props.onCollapsedChange?.(next);
    },
    toggleGroup: (id) => setOpenGroupIds((prev) => toggleSetId(prev, id)),
    toggleTree: (id) => setOpenTreeIds((prev) => toggleSetId(prev, id)),
  };
}
const EMPTY_SPS_NAV: readonly SupportItem[] = [];
const EMPTY_SPS_GROUPS: readonly SupportGroup[] = [];
const FALLBACK_SPS_WS: SupportWorkspace = { name: "客服收件箱" };

const pickSupportAsideAttrs = (
  props: SupportSidebarProps<unknown>,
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
    onSearch: _os,
    nav: _nv,
    groups: _gr,
    sla: _sl,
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

interface ResolvedSupportBundle {
  workspace: SupportWorkspace;
  navItems: readonly SupportItem[];
  groups: readonly SupportGroup[];
  sla?: SupportSlaSummary;
  user?: SupportUser;
}

const resolveSupportMeta = <TSource,>(
  props: SupportSidebarProps<TSource>,
  adapted: SupportSidebarData | undefined,
) => ({
  workspace: props.workspace ?? adapted?.workspace ?? FALLBACK_SPS_WS,
  sla: props.sla ?? adapted?.sla,
  user: props.user ?? adapted?.user,
});

const resolveSupportBundle = <TSource,>(
  props: SupportSidebarProps<TSource>,
  adapted: SupportSidebarData | undefined,
): ResolvedSupportBundle => ({
  ...resolveSupportMeta(props, adapted),
  ...dedupeSupportMenu(
    props.nav ?? adapted?.nav ?? EMPTY_SPS_NAV,
    props.groups ?? adapted?.groups ?? EMPTY_SPS_GROUPS,
  ),
});

interface SupportBodyProps {
  asideId: string;
  bundle: ResolvedSupportBundle;
  reducedMotion: boolean;
  labels: SupportSidebarLabels;
  onSearch?: () => void;
  state: ReturnType<typeof useSupportSidebarState>;
}

function SupportScrollArea(p: SupportBodyProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto pb-1">
      {p.bundle.navItems.length > 0 ? (
        <nav aria-label={`${p.labels.primaryNavLabel} ${p.asideId}`}>
          <SupportItemList
            asideId={p.asideId}
            items={p.bundle.navItems}
            kind="nav"
            currentId={p.state.currentId}
            collapsed={p.state.collapsed}
            reducedMotion={p.reducedMotion}
            openTreeIds={p.state.openTreeIds}
            labels={p.labels}
            onSelect={p.state.selectItem}
            onToggleTree={p.state.toggleTree}
          />
        </nav>
      ) : null}
      {p.bundle.groups.map((group) => (
        <SupportGroupSection
          key={group.id}
          asideId={p.asideId}
          group={group}
          open={p.state.openGroupIds.has(group.id)}
          currentId={p.state.currentId}
          collapsed={p.state.collapsed}
          reducedMotion={p.reducedMotion}
          openTreeIds={p.state.openTreeIds}
          labels={p.labels}
          onToggleGroup={p.state.toggleGroup}
          onSelect={p.state.selectItem}
          onToggleTree={p.state.toggleTree}
        />
      ))}
    </div>
  );
}

function SupportSidebarBody(p: SupportBodyProps) {
  return (
    <>
      <SupportHeader
        workspace={p.bundle.workspace}
        onSearch={p.onSearch}
        collapsed={p.state.collapsed}
        labels={p.labels}
        onToggleCollapse={p.state.toggleCollapse}
      />
      <SupportScrollArea {...p} />
      <div className="flex shrink-0 flex-col gap-2.5">
        {!p.state.collapsed && p.bundle.sla ? (
          <SupportSlaCard sla={p.bundle.sla} reducedMotion={p.reducedMotion} labels={p.labels} />
        ) : null}
        {p.bundle.user ? (
          <SupportUserCard user={p.bundle.user} collapsed={p.state.collapsed} labels={p.labels} />
        ) : null}
      </div>
    </>
  );
}

export function SupportSidebar<TSource = SupportSidebarData>(props: SupportSidebarProps<TSource>) {
  const asideId = useId();
  const adapted = useAdaptedData<SupportSidebarData, TSource>(props);
  const bundle = resolveSupportBundle(props, adapted);
  const surface = props.surface ?? "clean";
  const reducedMotion = useSupportReducedMotion();
  const state = useSupportSidebarState(props, bundle.navItems, bundle.groups);
  const labels = useMemo(
    () => ({ ...DEFAULT_SUPPORT_SIDEBAR_LABELS, ...props.labels }),
    [props.labels],
  );
  const isEmpty = bundle.navItems.length === 0 && bundle.groups.length === 0;

  return (
    <aside
      aria-label={props.label ?? `${bundle.workspace.name} ${labels.sidebarLabel} ${asideId}`}
      data-collapsed={state.collapsed ? "true" : undefined}
      data-surface={surface}
      className={spsRootClass(state.collapsed, surface, props.className)}
      {...pickSupportAsideAttrs(props as SupportSidebarProps<unknown>)}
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
        className="flex min-h-0 flex-1 flex-col gap-3.5"
      >
        <SupportSidebarBody
          asideId={asideId}
          bundle={bundle}
          reducedMotion={reducedMotion}
          labels={labels}
          onSearch={props.onSearch}
          state={state}
        />
      </DataState>
    </aside>
  );
}
