"use client";

/**
 * AgentChatRailScreen 最左侧图标导轨与项目切换器部件。
 */
import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, Compass, FolderKanban, PanelLeft, Plus } from "lucide-react";
import { useState } from "react";
import { formatRailNumber, getRailMonogram } from "./agent-chat-rail-screen.a-model.js";
import type {
  AgentChatRailLabels,
  AgentChatRailNavItem,
  AgentChatRailProject,
} from "./agent-chat-rail-screen.types.js";
import {
  agentChatRailPaneVariants,
  railCompactButtonClass,
  railIconButtonClass,
} from "./agent-chat-rail-screen.variants.js";

export interface RailIconStripProps {
  workspaceName?: string;
  items: readonly AgentChatRailNavItem[];
  activeRailId: string;
  sidebarOpen: boolean;
  navAriaLabel: string;
  labels: AgentChatRailLabels;
  onSelectRail: (id: string) => void;
  onToggleSidebar: () => void;
}

const RailNavButton = ({
  item,
  active,
  onSelect,
}: {
  item: AgentChatRailNavItem;
  active: boolean;
  onSelect: (id: string) => void;
}) => (
  <button
    type="button"
    aria-label={item.label}
    title={item.label}
    aria-current={active ? "page" : undefined}
    onClick={() => onSelect(item.id)}
    className={cn(railIconButtonClass, "relative")}
  >
    {item.icon ?? <Compass className="size-4" aria-hidden="true" />}
    {Boolean(item.badgeCount) && (
      <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-signal" />
    )}
  </button>
);

export const RailIconStrip = (p: RailIconStripProps) => {
  const monogram = getRailMonogram(p.workspaceName ?? "N").slice(0, 1);
  return (
    <nav
      aria-label={p.navAriaLabel}
      data-slot="agent-chat-rail-strip"
      className={cn(agentChatRailPaneVariants({ pane: "rail" }), "items-center justify-between")}
    >
      <div className="flex flex-col items-center gap-2">
        <span
          aria-hidden="true"
          className="mb-1 inline-flex size-7 items-center justify-center rounded-[8px] bg-primary text-[11px] font-semibold text-primary-foreground"
        >
          {monogram}
        </span>
        {p.items.map((item) => (
          <RailNavButton
            key={item.id}
            item={item}
            active={p.activeRailId === item.id}
            onSelect={p.onSelectRail}
          />
        ))}
      </div>
      <div className="flex flex-col items-center gap-2">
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
        <span
          aria-hidden="true"
          className="inline-flex size-7 items-center justify-center rounded-full bg-signal/12 text-[10.5px] font-semibold text-signal"
        >
          LC
        </span>
      </div>
    </nav>
  );
};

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
    className="absolute inset-x-2 top-full z-(--ui-z-dropdown) mt-1 box-border overflow-hidden rounded-xl bg-popover p-1 text-popover-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_8px_24px_rgba(0,0,0,0.08)]"
  >
    {projects.map((project) => (
      <button
        key={project.id}
        type="button"
        onClick={() => onPick(project.id)}
        className="box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-xs text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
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
            <Check className="size-3.5 text-signal" aria-hidden="true" />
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
  onNewSession: () => void;
}

export const RailProjectSwitcher = (p: RailProjectSwitcherProps) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const current = p.projects.find((item) => item.id === p.activeProjectId) ?? p.projects[0];
  const displayName = current?.name ?? p.labels.allProjectsFallback;

  return (
    <div className="relative flex h-12 shrink-0 items-center justify-between gap-1 px-2.5">
      <button
        type="button"
        aria-label={p.labels.projectSwitcherLabel}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((prev) => !prev)}
        className="box-border flex min-w-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-transparent px-2 py-1.5 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.04] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <span className="truncate text-[13px] font-semibold text-foreground">{displayName}</span>
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={p.labels.newSessionAction}
        title={p.labels.newSessionAction}
        onClick={p.onNewSession}
        className={railCompactButtonClass}
      >
        <Plus className="size-4" aria-hidden="true" />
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
