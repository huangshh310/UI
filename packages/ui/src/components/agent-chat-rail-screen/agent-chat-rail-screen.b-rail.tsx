"use client";

/**
 * AgentChatRailScreen 最左侧图标导轨与项目切换器部件。
 */
import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, Compass, FolderKanban, PanelLeft } from "lucide-react";
import { useState } from "react";
import { formatRailNumber, getRailMonogram } from "./agent-chat-rail-screen.a-model.js";
import type {
  AgentChatRailLabels,
  AgentChatRailNavItem,
  AgentChatRailProject,
} from "./agent-chat-rail-screen.types.js";
import {
  agentChatRailPaneVariants,
  railIconButtonClass,
} from "./agent-chat-rail-screen.variants.js";

export interface RailIconStripProps {
  items: readonly AgentChatRailNavItem[];
  activeRailId: string;
  sidebarOpen: boolean;
  navAriaLabel: string;
  labels: AgentChatRailLabels;
  onSelectRail: (id: string) => void;
  onToggleSidebar: () => void;
}

export const RailIconStrip = (p: RailIconStripProps) => (
  <nav
    aria-label={p.navAriaLabel}
    data-slot="agent-chat-rail-strip"
    className={cn(agentChatRailPaneVariants({ pane: "rail" }), "items-center justify-between")}
  >
    <div className="flex flex-col items-center gap-1.5">
      {p.items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-label={item.label}
          title={item.label}
          aria-current={p.activeRailId === item.id ? "page" : undefined}
          onClick={() => p.onSelectRail(item.id)}
          className={cn(railIconButtonClass, "relative")}
        >
          {item.icon ?? <Compass className="size-4" aria-hidden="true" />}
          {Boolean(item.badgeCount) && (
            <span className="absolute top-1 right-1 size-1.5 rounded-full bg-primary" />
          )}
        </button>
      ))}
    </div>
    <button
      type="button"
      aria-label={p.labels.toggleSidebarLabel}
      aria-pressed={p.sidebarOpen}
      title={p.labels.toggleSidebarLabel}
      onClick={p.onToggleSidebar}
      className={railIconButtonClass}
    >
      <PanelLeft className="size-4" aria-hidden="true" />
    </button>
  </nav>
);

const RailProjectDropdown = ({
  projects,
  activeProjectId,
  formatValue,
  onPick,
}: {
  projects: readonly AgentChatRailProject[];
  activeProjectId: string;
  formatValue?: (value: number) => string;
  onPick: (projectId: string) => void;
}) => (
  <div
    data-slot="agent-chat-rail-project-menu"
    className="absolute inset-x-2.5 top-full z-(--ui-z-dropdown) mt-1 box-border overflow-hidden rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-md"
  >
    {projects.map((project) => (
      <button
        key={project.id}
        type="button"
        onClick={() => onPick(project.id)}
        className="box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-xs text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <span className="flex min-w-0 items-center gap-2">
          <FolderKanban className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="truncate font-medium">{project.name}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          {project.sessionCount !== undefined && (
            <span className="font-mono text-[11px] text-muted-foreground">
              {formatRailNumber(project.sessionCount, formatValue)}
            </span>
          )}
          {project.id === activeProjectId && (
            <Check className="size-3.5 text-info" aria-hidden="true" />
          )}
        </span>
      </button>
    ))}
  </div>
);

export interface RailProjectSwitcherProps {
  projects: readonly AgentChatRailProject[];
  activeProjectId: string;
  labels: AgentChatRailLabels;
  formatValue?: (value: number) => string;
  onSelectProject: (projectId: string) => void;
}

export const RailProjectSwitcher = (p: RailProjectSwitcherProps) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const current = p.projects.find((item) => item.id === p.activeProjectId) ?? p.projects[0];
  const displayName = current?.name ?? p.labels.allProjectsFallback;

  return (
    <div className="relative border-b border-border p-2.5">
      <button
        type="button"
        aria-label={p.labels.projectSwitcherLabel}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((prev) => !prev)}
        className="box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-2 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:shadow-xs focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-info/12 text-[11px] font-semibold text-info">
            {current?.monogram ?? getRailMonogram(displayName)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-semibold text-foreground">
              {displayName}
            </span>
            {current?.summary && (
              <span className="block truncate text-[11px] text-muted-foreground">
                {current.summary}
              </span>
            )}
          </span>
        </span>
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      </button>
      {menuOpen && p.projects.length > 0 && (
        <RailProjectDropdown
          projects={p.projects}
          activeProjectId={p.activeProjectId}
          formatValue={p.formatValue}
          onPick={(id) => {
            p.onSelectProject(id);
            setMenuOpen(false);
          }}
        />
      )}
    </div>
  );
};
