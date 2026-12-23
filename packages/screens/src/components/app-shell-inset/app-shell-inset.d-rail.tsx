"use client";

/**
 * AppShell 折叠图标导轨：悬停导轨时品牌图标平滑淡切为展开按钮，分组以 28px 极细横线分隔。
 */
import { Folder, PanelLeftOpen, Search, SquarePen } from "lucide-react";
import { useState } from "react";
import { cn } from "@matt-ui/utils";
import { getMonogram } from "./app-shell-inset.a-model.js";
import { AppShellPopoverMenu } from "./app-shell-inset.c-menus.js";
import type {
  AppShellData,
  AppShellFrameVariant,
  AppShellLabels,
} from "./app-shell-inset.types.js";
import { appShellRailItemClass, appShellScrollAreaClass } from "./app-shell-inset.variants.js";

export interface AppShellCollapsedRailProps {
  frame: AppShellFrameVariant;
  data: AppShellData;
  activeNav: string;
  navAriaLabel: string;
  labels: AppShellLabels;
  onSelectNav: (id: string) => void;
  onToggleCollapse: () => void;
  onOpenCommand: () => void;
  onUserMenuAction?: (id: string) => void;
}

const RailBrandTrigger = ({
  frame,
  label,
  badge,
  onToggle,
}: {
  frame: AppShellFrameVariant;
  label: string;
  badge: React.ReactNode;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    onClick={onToggle}
    className="group relative box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-[7px] border-0 bg-foreground text-[11px] font-semibold text-background transition-colors duration-(--ui-duration-fast) outline-none group-hover/rail:bg-accent group-hover/rail:text-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
  >
    {frame === "flat" ? (
      <span aria-hidden="true">{badge}</span>
    ) : (
      <>
        <span
          aria-hidden="true"
          className="transition-opacity duration-(--ui-duration-fast) group-hover/rail:opacity-0"
        >
          {badge}
        </span>
        <PanelLeftOpen
          className="absolute size-4 opacity-0 transition-opacity duration-(--ui-duration-fast) group-hover/rail:opacity-100"
          aria-hidden="true"
        />
      </>
    )}
  </button>
);

const RailNavItems = ({
  data,
  activeNav,
  navAriaLabel,
  onSelectNav,
}: Pick<AppShellCollapsedRailProps, "data" | "activeNav" | "navAriaLabel" | "onSelectNav">) => {
  const navItems = data.navItems ?? [];
  const projects = data.projects ?? [];
  return (
    <nav
      aria-label={navAriaLabel}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(appShellScrollAreaClass, "mt-2 flex w-full flex-col items-center gap-0.5 py-1")}
    >
      {navItems.map((item) => (
        <button
          key={item.id}
          type="button"
          title={item.label}
          aria-label={item.label}
          aria-current={activeNav === item.id ? "page" : undefined}
          onClick={() => onSelectNav(item.id)}
          className={appShellRailItemClass}
        >
          {item.icon ?? <SquarePen className="size-4" aria-hidden="true" />}
        </button>
      ))}
      {projects.length > 0 && <div className="my-2.5 h-[0.5px] w-7 bg-border" />}
      {projects.map((project) => (
        <button
          key={project.id}
          type="button"
          title={project.label}
          aria-label={project.label}
          aria-current={activeNav === project.id ? "page" : undefined}
          onClick={() => onSelectNav(project.id)}
          className={appShellRailItemClass}
        >
          {project.icon ?? <Folder className="size-4" aria-hidden="true" />}
        </button>
      ))}
    </nav>
  );
};

const RailUserAvatar = ({
  data,
  labels,
  onUserMenuAction,
}: Pick<AppShellCollapsedRailProps, "data" | "labels" | "onUserMenuAction">) => {
  const [open, setOpen] = useState(false);
  if (!data.user) return null;
  const initials = data.user.initials ?? getMonogram(data.user.name);
  return (
    <div className="relative pt-2">
      <button
        type="button"
        aria-label={labels.userMenuTrigger}
        title={data.user.name}
        onClick={() => setOpen((prev) => !prev)}
        className="box-border inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-info/14 text-[10px] font-semibold text-info outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span aria-hidden="true">{initials}</span>
      </button>
      <AppShellPopoverMenu
        open={open}
        label={labels.userMenuTrigger}
        items={data.userMenuItems ?? []}
        header={{ title: data.user.name, subtitle: data.user.email, monogram: initials }}
        positionClass="bottom-10 left-0"
        onClose={() => setOpen(false)}
        onSelect={onUserMenuAction}
      />
    </div>
  );
};

export const AppShellCollapsedRail = ({
  frame,
  data,
  activeNav,
  navAriaLabel,
  labels,
  onSelectNav,
  onToggleCollapse,
  onOpenCommand,
  onUserMenuAction,
}: AppShellCollapsedRailProps) => {
  const wsName = data.workspace?.name ?? labels.workspaceFallback;
  const monogram = data.workspace?.monogram ?? getMonogram(wsName);

  return (
    <div
      data-slot="app-shell-rail"
      className="group/rail relative flex h-full flex-col items-center py-2.5"
    >
      <span className="sr-only">{wsName}</span>
      <div className="flex flex-col items-center gap-2">
        <RailBrandTrigger
          frame={frame}
          label={labels.expandSidebar}
          badge={data.workspace?.icon ?? monogram.slice(0, 1)}
          onToggle={onToggleCollapse}
        />
        <button
          type="button"
          aria-label={labels.searchPlaceholder}
          title={labels.searchPlaceholder}
          onClick={onOpenCommand}
          className="box-border inline-flex size-[30px] cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-card p-0 text-muted-foreground shadow-xs transition-shadow duration-(--ui-duration-fast) outline-none hover:text-foreground hover:shadow-sm focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Search className="size-3.5" aria-hidden="true" />
        </button>
      </div>
      <RailNavItems
        data={data}
        activeNav={activeNav}
        navAriaLabel={navAriaLabel}
        onSelectNav={onSelectNav}
      />
      <RailUserAvatar data={data} labels={labels} onUserMenuAction={onUserMenuAction} />
    </div>
  );
};
