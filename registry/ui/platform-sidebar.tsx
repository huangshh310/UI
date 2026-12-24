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
  Box,
  ChevronsUpDown,
  CircleHelp,
  Cloud,
  Cpu,
  Database,
  FileText,
  FlaskConical,
  Grid3x3,
  Home,
  Layers,
  MoreHorizontal,
  PanelLeft,
  PieChart,
  Plus,
  Rocket,
  Search,
  Server,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import {
  isValidElement,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";

export const platformRootClass = (
  collapsed: boolean,
  surface: PlatformSidebarSurface,
  className?: string,
): string =>
  cn(
    "relative flex h-full shrink-0 flex-col gap-3.5 overflow-hidden rounded-xl bg-sidebar p-3 text-[13px] leading-5 text-foreground antialiased",
    "transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
    collapsed ? "w-14" : "w-[272px]",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
    className,
  );

export const platformToolBtnClass = (size: "sm" | "md" | "lg"): string =>
  cn(
    "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-150",
    "hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    size === "sm" && "size-6",
    size === "md" && "size-7",
    size === "lg" && "size-8",
  );

export const platformRowBtnClass = (active: boolean, collapsed: boolean, tall = false): string =>
  cn(
    "group relative flex cursor-pointer items-center rounded-md border-0 text-[13px] leading-5 transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
    collapsed
      ? "mx-auto size-8 justify-center p-0"
      : tall
        ? "h-[34px] w-full gap-2.5 px-1.5 text-left"
        : "h-8 w-full gap-2.5 pr-1.5 pl-2 text-left",
    active
      ? "bg-accent font-medium text-foreground"
      : "bg-transparent text-foreground hover:bg-accent/70",
  );

export const platformBadgeClass = (): string =>
  "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-info-soft px-1.5 text-xs leading-none font-medium text-info tabular-nums";

export const platformSpaceSquareClass = (gradient: PlatformSpaceGradient): string => {
  const base =
    "relative inline-flex size-[22px] shrink-0 items-center justify-center rounded-[7px] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_0_0_0.5px_rgba(0,0,0,0.08)]";
  if (gradient === "apricot") return `${base} bg-linear-to-b from-palette-amber to-palette-orange`;
  if (gradient === "ocean") return `${base} bg-linear-to-b from-palette-cyan to-palette-blue`;
  if (gradient === "iris") return `${base} bg-linear-to-b from-palette-purple to-palette-blue`;
  if (gradient === "lagoon") return `${base} bg-linear-to-b from-palette-teal to-palette-green`;
  return `${base} bg-linear-to-b from-palette-red to-palette-pink`;
};

export const platformSpacePipClass = (status: PlatformSpaceStatus): string => {
  const base =
    "absolute -top-0.5 -right-0.5 block size-[7px] rounded-full ring-[1.5px] ring-sidebar";
  if (status === "live") return `${base} bg-success`;
  if (status === "failed") return `${base} bg-destructive`;
  return `${base} bg-muted-foreground`;
};

export const platformGpuCardClass = (
  surface: PlatformSidebarSurface,
  collapsed: boolean,
  clickable: boolean,
): string => {
  if (collapsed) {
    return cn(
      "mx-auto inline-flex size-8 items-center justify-center rounded-lg border-0 bg-transparent transition-colors duration-150",
      clickable && "cursor-pointer hover:bg-accent",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    );
  }
  return cn(
    "flex h-10 w-full items-center gap-2.5 rounded-[10px] border-0 bg-card pr-3 pl-2.5 text-left text-[13px] transition-shadow duration-150",
    clickable && "cursor-pointer hover:shadow-sm",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
  );
};
export type PlatformSidebarSurface = "clean" | "classic";

export type PlatformSpaceGradient = "ember" | "apricot" | "ocean" | "iris" | "lagoon";

export type PlatformSpaceStatus = "live" | "deploying" | "failed";

export type PlatformNavIcon =
  "models" | "knowledge" | "deployments" | "agents" | "billing" | "docs" | "support";

export type PlatformSpaceIcon = "rocket" | "flask" | "cloud" | "cube" | "layers";

export interface PlatformWorkspace {
  name: string;
  logo?: ReactNode;
  onSwitch?: () => void;
}

export interface PlatformModeOption {
  id: string;
  label: string;
  agent?: boolean;
}

export interface PlatformNotifications {
  unread?: number | boolean;
  onOpen?: () => void;
}

export interface PlatformNavItem {
  id: string;
  label: string;
  icon?: PlatformNavIcon | ReactNode;
  agent?: boolean;
  meta?: number | string;
  badge?: number | string;
}

export interface PlatformSpaceItem {
  id: string;
  label: string;
  gradient?: PlatformSpaceGradient;
  icon?: PlatformSpaceIcon | ReactNode;
  status?: PlatformSpaceStatus;
  meta?: string;
}

export interface PlatformSpacesGroup {
  label?: string;
  items: readonly PlatformSpaceItem[];
  onAdd?: () => void;
}

export interface PlatformGpuUsage {
  label: string;
  value: number;
  detail?: string;
  onClick?: () => void;
}

export interface PlatformFooterLink {
  id: string;
  label: string;
  icon?: PlatformNavIcon | ReactNode;
  onClick?: () => void;
}

export interface PlatformUser {
  name: string;
  detail?: string;
  avatar?: string;
  onMenu?: () => void;
}

export interface PlatformActiveMeta {
  kind: "nav" | "space" | "link";
  label: string;
}

export interface PlatformSidebarData {
  workspace: PlatformWorkspace;
  modes?: readonly PlatformModeOption[];
  notifications?: PlatformNotifications;
  nav: readonly PlatformNavItem[];
  spaces?: PlatformSpacesGroup;
  usage?: PlatformGpuUsage;
  links?: readonly PlatformFooterLink[];
  user?: PlatformUser;
}

export interface PlatformSidebarLabels extends DataStateLabels {
  sidebarLabel: string;
  primaryNavLabel: string;
  modeSwitchLabel: string;
  workspaceSwitchLabel: string;
  notificationsLabel: string;
  unreadSuffix: string;
  searchLabel: string;
  collapseLabel: string;
  expandLabel: string;
  spacesGroupLabel: string;
  addSpaceLabel: string;
  statusLiveLabel: string;
  statusDeployingLabel: string;
  statusFailedLabel: string;
  accountMenuLabel: string;
}

export interface PlatformSidebarBaseProps
  extends Omit<ComponentProps<"aside">, "onSelect">, DataStatusProps {
  surface?: PlatformSidebarSurface;
  workspace?: PlatformWorkspace;
  modes?: readonly PlatformModeOption[];
  mode?: string;
  defaultMode?: string;
  onModeChange?: (id: string) => void;
  onSearch?: () => void;
  notifications?: PlatformNotifications;
  nav?: readonly PlatformNavItem[];
  spaces?: PlatformSpacesGroup;
  usage?: PlatformGpuUsage;
  links?: readonly PlatformFooterLink[];
  user?: PlatformUser;
  current?: string;
  defaultCurrent?: string;
  onSelect?: (id: string, meta: PlatformActiveMeta) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  label?: string;
  labels?: Partial<PlatformSidebarLabels>;
}

export type PlatformSidebarProps<TSource = PlatformSidebarData> = PlatformSidebarBaseProps &
  DataSourceProps<PlatformSidebarData, TSource>;
const PLATFORM_GPU_HIGH_RATIO = 0.9;

const PLATFORM_GRADIENT_CYCLE: readonly PlatformSpaceGradient[] = [
  "ember",
  "apricot",
  "ocean",
  "iris",
  "lagoon",
];

const PLATFORM_ASK_MARK: readonly number[] = [1, 0, 1, 0, 1, 0, 1, 1, 1];

const DEFAULT_PLATFORM_SIDEBAR_LABELS: PlatformSidebarLabels = {
  loading: "正在加载平台导航…",
  empty: "暂无平台导航数据",
  error: "平台导航加载失败",
  retry: "重试",
  sidebarLabel: "平台导航",
  primaryNavLabel: "主业务导航",
  modeSwitchLabel: "工作视图切换",
  workspaceSwitchLabel: "切换工作区",
  notificationsLabel: "消息通知",
  unreadSuffix: "条未读",
  searchLabel: "全局搜索",
  collapseLabel: "收起侧边栏",
  expandLabel: "展开侧边栏",
  spacesGroupLabel: "运行环境",
  addSpaceLabel: "新建运行环境",
  statusLiveLabel: "运行正常",
  statusDeployingLabel: "部署中",
  statusFailedLabel: "部署异常",
  accountMenuLabel: "账户菜单",
};

const dedupePlatformItems = <T extends { id?: string }>(items: readonly T[]): T[] => {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    if (!item.id || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
};

const resolveSpaceGradient = (
  gradient: PlatformSpaceGradient | undefined,
  index: number,
): PlatformSpaceGradient =>
  gradient ?? PLATFORM_GRADIENT_CYCLE[index % PLATFORM_GRADIENT_CYCLE.length] ?? "ember";

const clampGpuRatio = (value: number): number => {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
};

const hasUnreadNotifications = (notifications?: PlatformNotifications): boolean => {
  if (!notifications || notifications.unread === undefined) return false;
  if (typeof notifications.unread === "boolean") return notifications.unread;
  return notifications.unread > 0;
};

const buildNotificationsAriaLabel = (
  notifications: PlatformNotifications,
  labels: PlatformSidebarLabels,
): string => {
  if (typeof notifications.unread === "number" && notifications.unread > 0) {
    return `${labels.notificationsLabel}，${notifications.unread} ${labels.unreadSuffix}`;
  }
  if (notifications.unread === true) {
    return `${labels.notificationsLabel}，有未读消息`;
  }
  return labels.notificationsLabel;
};

const buildPlatformSpaceAriaLabel = (
  space: PlatformSpaceItem,
  labels: PlatformSidebarLabels,
): string => {
  const parts = [space.label];
  if (space.status === "live") parts.push(labels.statusLiveLabel);
  else if (space.status === "deploying") parts.push(labels.statusDeployingLabel);
  else if (space.status === "failed") parts.push(labels.statusFailedLabel);
  if (space.meta) parts.push(space.meta);
  return parts.join("，");
};

const platformUserInitials = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed) return "管";
  const parts = trimmed.split(/\s+/);
  const [first, second] = parts;
  if (first && second) return `${first[0] ?? ""}${second[0] ?? ""}`.toUpperCase();
  return trimmed.slice(0, 2);
};
function PlatformWorkspaceLogo({ logo }: { logo?: ReactNode }) {
  if (logo) return <>{logo}</>;
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="4.5" height="4.5" rx="1" fill="currentColor" />
      <rect x="7.5" y="2" width="4.5" height="4.5" rx="1" fill="currentColor" opacity="0.45" />
      <rect x="2" y="7.5" width="4.5" height="4.5" rx="1" fill="currentColor" opacity="0.7" />
      <rect x="7.5" y="7.5" width="4.5" height="4.5" rx="1" fill="currentColor" />
    </svg>
  );
}

function PlatformAgentPixelMark() {
  return (
    <span aria-hidden="true" className="grid grid-cols-3 gap-[1.5px]">
      {PLATFORM_ASK_MARK.map((lit, idx) => (
        <span
          key={idx}
          className={`block size-[3px] rounded-[0.7px] ${lit ? "bg-palette-blue" : "bg-transparent"}`}
        />
      ))}
    </span>
  );
}

function PlatformNavGlyph({
  icon,
  agent,
}: {
  icon?: PlatformNavIcon | ReactNode;
  agent?: boolean;
}) {
  if (agent) return <Grid3x3 size={16} strokeWidth={1.6} aria-hidden="true" />;
  if (isValidElement(icon)) return icon;
  const p = { size: 16, strokeWidth: 1.6, "aria-hidden": true as const };
  if (icon === "knowledge") return <Database {...p} />;
  if (icon === "deployments") return <Server {...p} />;
  if (icon === "agents") return <Grid3x3 {...p} />;
  if (icon === "billing") return <PieChart {...p} />;
  if (icon === "docs") return <FileText {...p} />;
  if (icon === "support") return <CircleHelp {...p} />;
  return <Cpu {...p} />;
}

function PlatformSpaceGlyph({
  icon,
  fallbackLabel,
}: {
  icon?: PlatformSpaceIcon | ReactNode;
  fallbackLabel: string;
}) {
  if (isValidElement(icon)) return icon;
  const p = { size: 12, strokeWidth: 2, "aria-hidden": true as const };
  if (icon === "rocket") return <Rocket {...p} />;
  if (icon === "flask") return <FlaskConical {...p} />;
  if (icon === "cloud") return <Cloud {...p} />;
  if (icon === "cube") return <Box {...p} />;
  if (icon === "layers") return <Layers {...p} />;
  return (
    <span aria-hidden="true" className="text-[11px] leading-none font-semibold">
      {fallbackLabel.trim().slice(0, 1).toUpperCase() || "E"}
    </span>
  );
}
function PlatformNavTrailing({ item }: { item: PlatformNavItem }) {
  if (item.badge !== undefined) {
    return <span className={platformBadgeClass()}>{item.badge}</span>;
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

interface PlatformPrimaryNavProps {
  navId: string;
  items: readonly PlatformNavItem[];
  currentId: string | undefined;
  collapsed: boolean;
  labels: PlatformSidebarLabels;
  onSelectNav: (item: PlatformNavItem) => void;
}

function PlatformPrimaryNav(p: PlatformPrimaryNavProps) {
  if (p.items.length === 0) return null;
  return (
    <nav aria-label={`${p.labels.primaryNavLabel} ${p.navId}`} className="flex flex-col gap-[1px]">
      {p.items.map((item) => {
        const active = p.currentId === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={active ? "page" : undefined}
            title={item.label}
            onClick={() => p.onSelectNav(item)}
            className={platformRowBtnClass(active, p.collapsed)}
          >
            <span
              className={cn(
                "inline-flex size-4 shrink-0 items-center justify-center",
                active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
              )}
            >
              <PlatformNavGlyph icon={item.icon} agent={item.agent} />
            </span>
            {!p.collapsed ? (
              <>
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                <PlatformNavTrailing item={item} />
              </>
            ) : null}
          </button>
        );
      })}
    </nav>
  );
}

function LiveDeployBadge({ meta, reducedMotion }: { meta?: string; reducedMotion: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground tabular-nums"
    >
      <span className="relative flex size-1.5">
        {!reducedMotion ? (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success/65" />
        ) : null}
        <span className="relative inline-flex size-1.5 rounded-full bg-success" />
      </span>
      {meta ? <span>{meta}</span> : null}
    </span>
  );
}

function SpaceDeployStatus({
  space,
  reducedMotion,
  labels,
}: {
  space: PlatformSpaceItem;
  reducedMotion: boolean;
  labels: PlatformSidebarLabels;
}) {
  if (space.status === "live") {
    return <LiveDeployBadge meta={space.meta} reducedMotion={reducedMotion} />;
  }
  if (space.status === "deploying") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground"
      >
        <span
          className={cn(
            "inline-block size-2.5 rounded-full border-[1.5px] border-muted-foreground/30 border-t-muted-foreground",
            !reducedMotion && "animate-spin",
          )}
        />
        <span>{space.meta ?? labels.statusDeployingLabel}</span>
      </span>
    );
  }
  if (space.status === "failed") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex shrink-0 items-center gap-1.5 text-xs text-destructive"
      >
        <span className="inline-block size-1.5 rounded-full bg-destructive" />
        <span>{space.meta ?? labels.statusFailedLabel}</span>
      </span>
    );
  }
  if (!space.meta) return null;
  return <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{space.meta}</span>;
}

interface PlatformSpaceRowProps {
  space: PlatformSpaceItem;
  index: number;
  active: boolean;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: PlatformSidebarLabels;
  onSelect: () => void;
}

function PlatformSpaceRow(p: PlatformSpaceRowProps) {
  const gradient = resolveSpaceGradient(p.space.gradient, p.index);
  return (
    <button
      type="button"
      data-space={p.space.id}
      aria-current={p.active ? "page" : undefined}
      aria-label={buildPlatformSpaceAriaLabel(p.space, p.labels)}
      title={p.space.label}
      onClick={p.onSelect}
      className={platformRowBtnClass(p.active, p.collapsed, true)}
    >
      <span className={platformSpaceSquareClass(gradient)}>
        <PlatformSpaceGlyph icon={p.space.icon} fallbackLabel={p.space.label} />
        {p.collapsed && p.space.status ? (
          <span
            aria-hidden="true"
            data-space-pip={p.space.status}
            className={platformSpacePipClass(p.space.status)}
          />
        ) : null}
      </span>
      {!p.collapsed ? (
        <>
          <span className="min-w-0 flex-1 truncate">{p.space.label}</span>
          <SpaceDeployStatus space={p.space} reducedMotion={p.reducedMotion} labels={p.labels} />
        </>
      ) : null}
    </button>
  );
}

interface PlatformSpacesSectionProps {
  sectionId: string;
  spaces?: PlatformSpacesGroup;
  items: readonly PlatformSpaceItem[];
  currentId: string | undefined;
  collapsed: boolean;
  reducedMotion: boolean;
  labels: PlatformSidebarLabels;
  onSelectSpace: (space: PlatformSpaceItem) => void;
}

function PlatformSpacesSection(p: PlatformSpacesSectionProps) {
  if (p.items.length === 0) return null;
  const heading = p.spaces?.label ?? p.labels.spacesGroupLabel;

  return (
    <section aria-label={`${heading} ${p.sectionId}`} className="flex flex-col gap-1">
      {!p.collapsed ? (
        <div className="flex h-6 items-center justify-between pr-0.5 pl-2">
          <span className="text-xs leading-4 font-medium text-muted-foreground">{heading}</span>
          {p.spaces?.onAdd ? (
            <button
              type="button"
              aria-label={p.labels.addSpaceLabel}
              onClick={p.spaces.onAdd}
              className={platformToolBtnClass("sm")}
            >
              <Plus size={14} strokeWidth={1.7} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-col gap-[1px]">
        {p.items.map((space, idx) => (
          <PlatformSpaceRow
            key={space.id}
            space={space}
            index={idx}
            active={p.currentId === space.id}
            collapsed={p.collapsed}
            reducedMotion={p.reducedMotion}
            labels={p.labels}
            onSelect={() => p.onSelectSpace(space)}
          />
        ))}
      </div>
    </section>
  );
}
const GPU_RING_CIRCUMFERENCE = 2 * Math.PI * 6;

function GpuProgressRing({ ratio, high }: { ratio: number; high: boolean }) {
  const offset = GPU_RING_CIRCUMFERENCE * (1 - ratio);
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0 -rotate-90"
    >
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.12" strokeWidth="2.2" />
      <circle
        cx="8"
        cy="8"
        r="6"
        stroke={high ? "var(--ui-palette-pink)" : "var(--ui-palette-blue)"}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray={GPU_RING_CIRCUMFERENCE}
        strokeDashoffset={offset}
      />
    </svg>
  );
}

function GpuCardInner({
  usage,
  ratio,
  pct,
  high,
  collapsed,
}: {
  usage: PlatformGpuUsage;
  ratio: number;
  pct: number;
  high: boolean;
  collapsed: boolean;
}) {
  if (collapsed) return <GpuProgressRing ratio={ratio} high={high} />;
  return (
    <>
      <GpuProgressRing ratio={ratio} high={high} />
      <span className="min-w-0 flex-1 truncate">
        <span className="font-medium text-foreground">{usage.label}</span>
        {usage.detail ? <span className="ml-1.5 text-muted-foreground">{usage.detail}</span> : null}
      </span>
      <span
        className={cn(
          "shrink-0 text-xs font-medium tabular-nums",
          high ? "text-palette-pink" : "text-muted-foreground",
        )}
      >
        {pct}%
      </span>
    </>
  );
}

function PlatformGpuCard({
  usage,
  surface,
  collapsed,
}: {
  usage: PlatformGpuUsage;
  surface: PlatformSidebarSurface;
  collapsed: boolean;
}) {
  const ratio = clampGpuRatio(usage.value);
  const pct = Math.round(ratio * 100);
  const high = ratio >= PLATFORM_GPU_HIGH_RATIO;
  const labelText = `${usage.label}，${pct}%`;
  const inner = (
    <GpuCardInner usage={usage} ratio={ratio} pct={pct} high={high} collapsed={collapsed} />
  );

  if (usage.onClick) {
    return (
      <button
        type="button"
        data-gpu-card=""
        data-high={high ? "true" : undefined}
        aria-label={labelText}
        title={labelText}
        onClick={usage.onClick}
        className={platformGpuCardClass(surface, collapsed, true)}
      >
        {inner}
      </button>
    );
  }

  return (
    <div
      data-gpu-card=""
      data-high={high ? "true" : undefined}
      title={labelText}
      className={platformGpuCardClass(surface, collapsed, false)}
    >
      {inner}
    </div>
  );
}

function PlatformFooterLinks({
  links,
  currentId,
  collapsed,
  onSelectLink,
}: {
  links: readonly PlatformFooterLink[];
  currentId: string | undefined;
  collapsed: boolean;
  onSelectLink: (link: PlatformFooterLink) => void;
}) {
  if (links.length === 0) return null;
  return (
    <div className="flex flex-col gap-[1px]">
      {links.map((link) => {
        const active = currentId === link.id;
        return (
          <button
            key={link.id}
            type="button"
            aria-current={active ? "page" : undefined}
            title={link.label}
            onClick={() => onSelectLink(link)}
            className={platformRowBtnClass(active, collapsed)}
          >
            <span
              className={cn(
                "inline-flex size-4 shrink-0 items-center justify-center",
                active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
              )}
            >
              <PlatformNavGlyph icon={link.icon} />
            </span>
            {!collapsed ? <span className="min-w-0 flex-1 truncate">{link.label}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

function PlatformAvatar({ user }: { user: PlatformUser }) {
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
      {platformUserInitials(user.name)}
    </span>
  );
}

function PlatformUserRow({
  user,
  collapsed,
  labels,
}: {
  user: PlatformUser;
  collapsed: boolean;
  labels: PlatformSidebarLabels;
}) {
  if (collapsed) {
    return (
      <div title={user.name} className="mx-auto flex items-center justify-center pt-1">
        <PlatformAvatar user={user} />
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2.5 border-t border-border/70 px-1 pt-2.5">
      <PlatformAvatar user={user} />
      <div className="min-w-0 flex-1">
        <p className="m-0 truncate text-[13px] leading-4 font-medium text-foreground">
          {user.name}
        </p>
        {user.detail ? (
          <p className="m-0 truncate text-xs leading-4 text-muted-foreground">{user.detail}</p>
        ) : null}
      </div>
      {user.onMenu ? (
        <button
          type="button"
          aria-label={labels.accountMenuLabel}
          title={labels.accountMenuLabel}
          onClick={user.onMenu}
          className={platformToolBtnClass("md")}
        >
          <MoreHorizontal size={16} strokeWidth={1.6} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
function PlatformWorkspaceTrigger({
  workspace,
  labels,
}: {
  workspace: PlatformWorkspace;
  labels: PlatformSidebarLabels;
}) {
  const content = (
    <>
      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-primary text-primary-foreground">
        <PlatformWorkspaceLogo logo={workspace.logo} />
      </span>
      <span className="min-w-0 truncate text-[15px] leading-5 font-medium tracking-[-0.01em] text-foreground">
        {workspace.name}
      </span>
    </>
  );

  if (!workspace.onSwitch) {
    return <div className="flex h-8 min-w-0 flex-1 items-center gap-2 pr-1.5 pl-1">{content}</div>;
  }
  return (
    <button
      type="button"
      aria-label={`${labels.workspaceSwitchLabel}：${workspace.name}`}
      onClick={workspace.onSwitch}
      className="flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent pr-1.5 pl-1 text-left transition-colors hover:bg-accent/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {content}
      <ChevronsUpDown
        size={14}
        strokeWidth={1.6}
        aria-hidden="true"
        className="shrink-0 text-muted-foreground"
      />
    </button>
  );
}

function PlatformNotificationBtn({
  notifications,
  labels,
}: {
  notifications: PlatformNotifications;
  labels: PlatformSidebarLabels;
}) {
  const showUnread = hasUnreadNotifications(notifications);
  return (
    <button
      type="button"
      aria-label={buildNotificationsAriaLabel(notifications, labels)}
      title={labels.notificationsLabel}
      onClick={notifications.onOpen}
      className={platformToolBtnClass("md")}
    >
      <Bell size={16} strokeWidth={1.6} aria-hidden="true" />
      {showUnread ? (
        <span
          aria-hidden="true"
          data-unread-dot=""
          className="absolute top-1 right-1 size-1.5 rounded-full bg-destructive ring-[1.5px] ring-sidebar"
        />
      ) : null}
    </button>
  );
}

interface PlatformHeaderProps {
  workspace: PlatformWorkspace;
  notifications?: PlatformNotifications;
  onSearch?: () => void;
  collapsed: boolean;
  labels: PlatformSidebarLabels;
  onToggleCollapse: () => void;
}

function PlatformHeader(p: PlatformHeaderProps) {
  return (
    <div className="flex h-8 shrink-0 items-center justify-between gap-0.5">
      {!p.collapsed ? <PlatformWorkspaceTrigger workspace={p.workspace} labels={p.labels} /> : null}
      <div
        className={cn("flex shrink-0 items-center gap-0.5", p.collapsed && "w-full justify-center")}
      >
        {!p.collapsed && p.notifications ? (
          <PlatformNotificationBtn notifications={p.notifications} labels={p.labels} />
        ) : null}
        {!p.collapsed && p.onSearch ? (
          <button
            type="button"
            aria-label={p.labels.searchLabel}
            title={p.labels.searchLabel}
            onClick={p.onSearch}
            className={platformToolBtnClass("md")}
          >
            <Search size={16} strokeWidth={1.6} aria-hidden="true" />
          </button>
        ) : null}
        <button
          type="button"
          aria-expanded={!p.collapsed}
          aria-label={p.collapsed ? p.labels.expandLabel : p.labels.collapseLabel}
          title={p.collapsed ? p.labels.expandLabel : p.labels.collapseLabel}
          onClick={p.onToggleCollapse}
          className={platformToolBtnClass(p.collapsed ? "lg" : "md")}
        >
          <PanelLeft size={16} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function ModeTabButton({
  option,
  selected,
  onClick,
  onKeyDown,
}: {
  option: PlatformModeOption;
  selected: boolean;
  onClick: () => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      onClick={onClick}
      onKeyDown={onKeyDown}
      className={cn(
        "relative z-10 inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-transparent px-2.5 text-[13px] font-medium transition-colors duration-150",
        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        selected ? "text-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {option.agent ? (
        <PlatformAgentPixelMark />
      ) : (
        <Home size={15} strokeWidth={1.6} aria-hidden="true" />
      )}
      <span className="truncate">{option.label}</span>
    </button>
  );
}

function PlatformModeSwitcher({
  modes,
  activeModeId,
  labels,
  onSelectMode,
}: {
  modes: readonly PlatformModeOption[];
  activeModeId: string;
  labels: PlatformSidebarLabels;
  onSelectMode: (id: string) => void;
}) {
  if (modes.length !== 2) return null;
  const activeIdx = modes[1]?.id === activeModeId ? 1 : 0;

  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const target = modes[activeIdx === 0 ? 1 : 0];
    if (target) onSelectMode(target.id);
  };

  return (
    <div
      role="tablist"
      aria-label={labels.modeSwitchLabel}
      data-mode-index={activeIdx}
      className="relative grid shrink-0 grid-cols-2 gap-1 rounded-[10px] p-0.5"
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc(50%-4px)] rounded-lg bg-card",
          "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
          "transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
          activeIdx === 1 ? "translate-x-[calc(100%+4px)]" : "translate-x-0",
        )}
      />
      {modes.map((opt) => (
        <ModeTabButton
          key={opt.id}
          option={opt}
          selected={opt.id === modes[activeIdx]?.id}
          onClick={() => onSelectMode(opt.id)}
          onKeyDown={onKeyDown}
        />
      ))}
    </div>
  );
}
interface PlatformInteractiveState {
  currentId: string | undefined;
  modeId: string;
  collapsed: boolean;
  selectMode: (id: string) => void;
  selectNav: (item: PlatformNavItem) => void;
  selectSpace: (space: PlatformSpaceItem) => void;
  selectLink: (link: PlatformFooterLink) => void;
  toggleCollapse: () => void;
}

const usePlatformReducedMotion = (): boolean => Boolean(useReducedMotion());

const resolvePlatformDefaults = (
  props: PlatformSidebarBaseProps,
  modes: readonly PlatformModeOption[],
  navItems: readonly PlatformNavItem[],
  spaceItems: readonly PlatformSpaceItem[],
) => ({
  current: props.defaultCurrent ?? spaceItems[0]?.id ?? navItems[0]?.id,
  mode: props.defaultMode ?? modes[0]?.id ?? "",
  fallbackMode: modes[0]?.id ?? "",
});

function usePlatformSidebarState(
  props: PlatformSidebarBaseProps,
  modes: readonly PlatformModeOption[],
  navItems: readonly PlatformNavItem[],
  spaceItems: readonly PlatformSpaceItem[],
): PlatformInteractiveState {
  const defaults = resolvePlatformDefaults(props, modes, navItems, spaceItems);
  const [innerCurrent, setInnerCurrent] = useState<string | undefined>(defaults.current);
  const [innerMode, setInnerMode] = useState<string>(defaults.mode);
  const [innerCollapsed, setInnerCollapsed] = useState<boolean>(Boolean(props.defaultCollapsed));

  const currentId = props.current ?? innerCurrent;
  const modeId = props.mode ?? (innerMode || defaults.fallbackMode);
  const collapsed = props.collapsed ?? innerCollapsed;

  const commitCurrent = (id: string, kind: "nav" | "space" | "link", label: string) => {
    if (props.current === undefined) setInnerCurrent(id);
    props.onSelect?.(id, { kind, label });
  };

  return {
    currentId,
    modeId,
    collapsed,
    selectMode: (id) => {
      if (props.mode === undefined) setInnerMode(id);
      props.onModeChange?.(id);
    },
    selectNav: (item) => commitCurrent(item.id, "nav", item.label),
    selectSpace: (space) => commitCurrent(space.id, "space", space.label),
    selectLink: (link) => {
      commitCurrent(link.id, "link", link.label);
      link.onClick?.();
    },
    toggleCollapse: () => {
      const next = !collapsed;
      if (props.collapsed === undefined) setInnerCollapsed(next);
      props.onCollapsedChange?.(next);
    },
  };
}
const EMPTY_PLATFORM_NAV: readonly PlatformNavItem[] = [];
const EMPTY_PLATFORM_MODES: readonly PlatformModeOption[] = [];
const EMPTY_PLATFORM_LINKS: readonly PlatformFooterLink[] = [];
const FALLBACK_PLATFORM_WS: PlatformWorkspace = { name: "智算云平台" };

const pickPlatformAsideAttrs = (
  props: PlatformSidebarProps<unknown>,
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
    modes: _ms,
    mode: _m,
    defaultMode: _dm,
    onModeChange: _omc,
    onSearch: _os,
    notifications: _nt,
    nav: _nv,
    spaces: _sp,
    usage: _us,
    links: _lk,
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

interface ResolvedPlatformBundle {
  workspace: PlatformWorkspace;
  modes: readonly PlatformModeOption[];
  notifications?: PlatformNotifications;
  navItems: readonly PlatformNavItem[];
  spaces?: PlatformSpacesGroup;
  spaceItems: readonly PlatformSpaceItem[];
  usage?: PlatformGpuUsage;
  links: readonly PlatformFooterLink[];
  user?: PlatformUser;
}

const resolvePlatformHead = <TSource,>(
  props: PlatformSidebarProps<TSource>,
  adapted: PlatformSidebarData | undefined,
) => ({
  workspace: props.workspace ?? adapted?.workspace ?? FALLBACK_PLATFORM_WS,
  modes: props.modes ?? adapted?.modes ?? EMPTY_PLATFORM_MODES,
  notifications: props.notifications ?? adapted?.notifications,
});

const resolvePlatformFoot = <TSource,>(
  props: PlatformSidebarProps<TSource>,
  adapted: PlatformSidebarData | undefined,
) => ({
  usage: props.usage ?? adapted?.usage,
  links: dedupePlatformItems(props.links ?? adapted?.links ?? EMPTY_PLATFORM_LINKS),
  user: props.user ?? adapted?.user,
});

const resolvePlatformBundle = <TSource,>(
  props: PlatformSidebarProps<TSource>,
  adapted: PlatformSidebarData | undefined,
): ResolvedPlatformBundle => {
  const spaces = props.spaces ?? adapted?.spaces;
  return {
    ...resolvePlatformHead(props, adapted),
    navItems: dedupePlatformItems(props.nav ?? adapted?.nav ?? EMPTY_PLATFORM_NAV),
    spaces,
    spaceItems: dedupePlatformItems(spaces?.items ?? []),
    ...resolvePlatformFoot(props, adapted),
  };
};

interface PlatformBodyProps {
  asideId: string;
  bundle: ResolvedPlatformBundle;
  surface: PlatformSidebarSurface;
  reducedMotion: boolean;
  labels: PlatformSidebarLabels;
  onSearch?: () => void;
  state: ReturnType<typeof usePlatformSidebarState>;
}

function PlatformMiddleScroll(p: PlatformBodyProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pb-1">
      <PlatformPrimaryNav
        navId={p.asideId}
        items={p.bundle.navItems}
        currentId={p.state.currentId}
        collapsed={p.state.collapsed}
        labels={p.labels}
        onSelectNav={p.state.selectNav}
      />
      <PlatformSpacesSection
        sectionId={p.asideId}
        spaces={p.bundle.spaces}
        items={p.bundle.spaceItems}
        currentId={p.state.currentId}
        collapsed={p.state.collapsed}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
        onSelectSpace={p.state.selectSpace}
      />
    </div>
  );
}

function PlatformSidebarBody(p: PlatformBodyProps) {
  return (
    <>
      <PlatformHeader
        workspace={p.bundle.workspace}
        notifications={p.bundle.notifications}
        onSearch={p.onSearch}
        collapsed={p.state.collapsed}
        labels={p.labels}
        onToggleCollapse={p.state.toggleCollapse}
      />
      {!p.state.collapsed ? (
        <PlatformModeSwitcher
          modes={p.bundle.modes}
          activeModeId={p.state.modeId}
          labels={p.labels}
          onSelectMode={p.state.selectMode}
        />
      ) : null}
      <PlatformMiddleScroll {...p} />
      <div className="grid shrink-0 gap-2">
        {p.bundle.usage ? (
          <PlatformGpuCard
            usage={p.bundle.usage}
            surface={p.surface}
            collapsed={p.state.collapsed}
          />
        ) : null}
        <PlatformFooterLinks
          links={p.bundle.links}
          currentId={p.state.currentId}
          collapsed={p.state.collapsed}
          onSelectLink={p.state.selectLink}
        />
        {p.bundle.user ? (
          <PlatformUserRow user={p.bundle.user} collapsed={p.state.collapsed} labels={p.labels} />
        ) : null}
      </div>
    </>
  );
}

export function PlatformSidebar<TSource = PlatformSidebarData>(
  props: PlatformSidebarProps<TSource>,
) {
  const asideId = useId();
  const adapted = useAdaptedData<PlatformSidebarData, TSource>(props);
  const bundle = resolvePlatformBundle(props, adapted);
  const surface = props.surface ?? "clean";
  const reducedMotion = usePlatformReducedMotion();
  const state = usePlatformSidebarState(props, bundle.modes, bundle.navItems, bundle.spaceItems);
  const labels = useMemo(
    () => ({ ...DEFAULT_PLATFORM_SIDEBAR_LABELS, ...props.labels }),
    [props.labels],
  );
  const isEmpty = bundle.navItems.length === 0 && bundle.spaceItems.length === 0;

  return (
    <aside
      aria-label={props.label ?? `${bundle.workspace.name} ${labels.sidebarLabel} ${asideId}`}
      data-collapsed={state.collapsed ? "true" : undefined}
      data-surface={surface}
      className={platformRootClass(state.collapsed, surface, props.className)}
      {...pickPlatformAsideAttrs(props as PlatformSidebarProps<unknown>)}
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
        <PlatformSidebarBody
          asideId={asideId}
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
