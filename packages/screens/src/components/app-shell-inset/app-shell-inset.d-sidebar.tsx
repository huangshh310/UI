"use client";

/**
 * AppShell 展开态左侧导航边栏：工作区切换器、搜索框、主导航与项目树、公告与账户菜单。
 */
import { ChevronDown, PanelLeftClose, Search, SquarePen } from "lucide-react";
import { useState } from "react";
import { cn } from "@matt-ui/utils";
import { formatShellNumber, getMonogram } from "./app-shell-inset.a-model.js";
import {
  AppShellAnnouncements,
  AppShellGettingStartedCard,
  AppShellPopoverMenu,
} from "./app-shell-inset.c-menus.js";
import { ProjectChatBranch } from "./app-shell-inset.d-projects.js";
import { AppShellCollapsedRail } from "./app-shell-inset.d-rail.js";
import type {
  AppShellAnnouncement,
  AppShellData,
  AppShellFrameVariant,
  AppShellLabels,
  AppShellNavItem,
} from "./app-shell-inset.types.js";
import {
  appShellIconButtonClass,
  appShellNavItemClass,
  appShellScrollAreaClass,
  appShellSearchTriggerClass,
} from "./app-shell-inset.variants.js";

export interface AppShellSidebarContentProps {
  frame: AppShellFrameVariant;
  data: AppShellData;
  activeNav: string;
  collapsed: boolean;
  navAriaLabel: string;
  announcements: readonly AppShellAnnouncement[];
  labels: AppShellLabels;
  formatValue?: (value: number) => string;
  onSelectNav: (id: string) => void;
  onToggleCollapse: () => void;
  onOpenCommand: () => void;
  onSelectChat?: (chatId: string) => void;
  onPinChat?: (chatId: string, pinned: boolean) => void;
  onDismissAnnouncement: (id: string) => void;
  onAnnouncementAction?: (id: string) => void;
  onGettingStartedClick?: () => void;
  onWorkspaceMenuAction?: (id: string) => void;
  onUserMenuAction?: (id: string) => void;
}

const WorkspaceSwitcherButton = ({
  open,
  triggerLabel,
  workspaceName,
  icon,
  hasMenu,
  onToggle,
}: {
  open: boolean;
  triggerLabel: string;
  workspaceName: string;
  icon: React.ReactNode;
  hasMenu: boolean;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-expanded={open}
    title={triggerLabel}
    onClick={onToggle}
    className="box-border flex min-w-0 cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-transparent px-1.5 py-1 text-left outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
  >
    <span className="sr-only">{triggerLabel}</span>
    <span
      aria-hidden="true"
      className="inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-foreground text-[11px] font-bold text-background"
    >
      {icon}
    </span>
    <span className="truncate text-[13px] font-semibold text-foreground">{workspaceName}</span>
    {hasMenu && (
      <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    )}
  </button>
);

const SidebarWorkspaceHeader = (
  p: Pick<
    AppShellSidebarContentProps,
    "data" | "labels" | "onToggleCollapse" | "onWorkspaceMenuAction"
  >,
) => {
  const [wsMenuOpen, setWsMenuOpen] = useState(false);
  const workspaceName = p.data.workspace?.name ?? p.labels.workspaceFallback;
  const monogram = p.data.workspace?.monogram ?? getMonogram(workspaceName);
  const menuItems = p.data.workspaceMenuItems ?? [];
  return (
    <div className="relative flex h-12 shrink-0 items-center justify-between gap-1 px-2.5">
      <WorkspaceSwitcherButton
        open={wsMenuOpen}
        triggerLabel={p.labels.workspaceMenuTrigger}
        workspaceName={workspaceName}
        icon={p.data.workspace?.icon ?? monogram.slice(0, 1)}
        hasMenu={menuItems.length > 0}
        onToggle={() => setWsMenuOpen((prev) => !prev)}
      />
      <button
        type="button"
        aria-label={p.labels.collapseSidebar}
        title={p.labels.collapseSidebar}
        onClick={p.onToggleCollapse}
        className={appShellIconButtonClass}
      >
        <PanelLeftClose className="size-4" aria-hidden="true" />
      </button>
      <AppShellPopoverMenu
        open={wsMenuOpen}
        label={p.labels.workspaceMenuTrigger}
        items={menuItems}
        positionClass="top-11 left-2.5"
        onClose={() => setWsMenuOpen(false)}
        onSelect={p.onWorkspaceMenuAction}
      />
    </div>
  );
};

const SidebarUserFooter = ({
  data,
  labels,
  onUserMenuAction,
}: Pick<AppShellSidebarContentProps, "data" | "labels" | "onUserMenuAction">) => {
  const [open, setOpen] = useState(false);
  if (!data.user) return null;
  const initials = data.user.initials ?? getMonogram(data.user.name);
  const menuItems = data.userMenuItems ?? [];

  return (
    <div className="relative pt-0.5">
      <button
        type="button"
        aria-expanded={open}
        title={labels.userMenuTrigger}
        onClick={() => setOpen((prev) => !prev)}
        className="box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-transparent px-1.5 py-1.5 text-left outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <span className="sr-only">{labels.userMenuTrigger}</span>
        <span className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-info/14 text-[10px] font-semibold text-info"
          >
            {initials}
          </span>
          <span className="truncate text-xs font-medium text-foreground">{data.user.name}</span>
        </span>
        {menuItems.length > 0 && (
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
      </button>
      <AppShellPopoverMenu
        open={open}
        label={labels.userMenuTrigger}
        items={menuItems}
        header={{ title: data.user.name, subtitle: data.user.email, monogram: initials }}
        positionClass="bottom-10 left-0"
        onClose={() => setOpen(false)}
        onSelect={onUserMenuAction}
      />
    </div>
  );
};

const PrimaryNavSection = ({
  items,
  activeNav,
  formatValue,
  onSelectNav,
}: {
  items: readonly AppShellNavItem[];
  activeNav: string;
  formatValue?: (value: number) => string;
  onSelectNav: (id: string) => void;
}) => {
  if (items.length === 0) return null;
  return (
    <div className="space-y-0.5">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-current={activeNav === item.id ? "page" : undefined}
          onClick={() => onSelectNav(item.id)}
          className={appShellNavItemClass}
        >
          <span
            className="inline-flex size-4 shrink-0 items-center justify-center"
            aria-hidden="true"
          >
            {item.icon ?? <SquarePen className="size-4" />}
          </span>
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          {item.count !== undefined && (
            <span className="font-mono text-[11px] text-muted-foreground">
              {formatShellNumber(item.count, formatValue)}
            </span>
          )}
        </button>
      ))}
    </div>
  );
};

const SidebarFooterStack = (props: AppShellSidebarContentProps) => (
  <div className="mt-2 shrink-0 space-y-2">
    <AppShellAnnouncements
      announcements={props.announcements}
      labels={props.labels}
      onDismiss={props.onDismissAnnouncement}
      onAction={props.onAnnouncementAction}
    />
    {props.data.gettingStarted && (
      <AppShellGettingStartedCard
        card={props.data.gettingStarted}
        labels={props.labels}
        formatValue={props.formatValue}
        onClick={props.onGettingStartedClick}
      />
    )}
    <SidebarUserFooter
      data={props.data}
      labels={props.labels}
      onUserMenuAction={props.onUserMenuAction}
    />
  </div>
);

const ProjectsNavSection = (props: AppShellSidebarContentProps) => {
  const projects = props.data.projects ?? [];
  if (projects.length === 0) return null;
  return (
    <div className="space-y-0.5">
      <p className="m-0 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
        {props.labels.projectsHeading}
      </p>
      {projects.map((project) => (
        <ProjectChatBranch
          key={project.id}
          project={project}
          chats={props.data.chats ?? []}
          activeNav={props.activeNav}
          labels={props.labels}
          onSelectNav={props.onSelectNav}
          onSelectChat={props.onSelectChat}
          onPinChat={props.onPinChat}
        />
      ))}
    </div>
  );
};

export const AppShellSidebarContent = (props: AppShellSidebarContentProps) => {
  if (props.collapsed) return <AppShellCollapsedRail {...props} />;
  const { data, labels } = props;

  return (
    <div data-slot="app-shell-sidebar-inner" className="relative flex h-full flex-col">
      <SidebarWorkspaceHeader
        data={data}
        labels={labels}
        onToggleCollapse={props.onToggleCollapse}
        onWorkspaceMenuAction={props.onWorkspaceMenuAction}
      />
      <div className="flex min-h-0 flex-1 flex-col px-2.5 pb-2.5">
        <div className="shrink-0">
          <button
            type="button"
            onClick={props.onOpenCommand}
            className={appShellSearchTriggerClass}
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{labels.searchPlaceholder}</span>
            </span>
            <kbd className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground shadow-[inset_0_0_0_0.5px_var(--ui-border)]">
              {labels.searchShortcut}
            </kbd>
          </button>
        </div>
        <nav
          aria-label={props.navAriaLabel}
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          className={cn(appShellScrollAreaClass, "mt-2.5 space-y-4 pr-0.5")}
        >
          <PrimaryNavSection
            items={data.navItems ?? []}
            activeNav={props.activeNav}
            formatValue={props.formatValue}
            onSelectNav={props.onSelectNav}
          />
          <ProjectsNavSection {...props} />
        </nav>
        <SidebarFooterStack {...props} />
      </div>
    </div>
  );
};
