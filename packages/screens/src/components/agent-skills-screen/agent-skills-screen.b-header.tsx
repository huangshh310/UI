"use client";

import { Blocks, Search } from "lucide-react";
import { useId } from "react";
import { formatAgentSkillsCount } from "./agent-skills-screen.a-model.js";
import type { AgentSkillsScreenLabels, AgentSkillsTab } from "./agent-skills-screen.types.js";
import {
  agentSkillsHeaderClass,
  agentSkillsInputClass,
  agentSkillsTabVariants,
} from "./agent-skills-screen.variants.js";

const AgentSkillsTitleBlock = ({
  title,
  subtitle,
  workspaceName,
  labels,
}: {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  labels: AgentSkillsScreenLabels;
}) => (
  <div className="flex min-w-0 flex-wrap items-center gap-2">
    <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <Blocks className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">
        {title ?? labels.defaultTitle}
      </h2>
    </div>
    {workspaceName && (
      <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
        {workspaceName}
      </span>
    )}
    <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[820px]:inline">
      {subtitle ?? labels.defaultSubtitle}
    </p>
  </div>
);

const AgentSkillsTabBar = ({
  activeTab,
  installedCount,
  discoverCount,
  panelId,
  labels,
  formatValue,
  onTabChange,
}: {
  activeTab: AgentSkillsTab;
  installedCount: number;
  discoverCount: number;
  panelId: string;
  labels: AgentSkillsScreenLabels;
  formatValue?: (val: number) => string;
  onTabChange: (tab: AgentSkillsTab) => void;
}) => (
  <div
    role="tablist"
    aria-label={labels.tabsAriaLabel}
    className="flex flex-wrap items-center gap-1.5"
  >
    <button
      type="button"
      role="tab"
      aria-selected={activeTab === "installed"}
      aria-controls={panelId}
      onClick={() => onTabChange("installed")}
      className={agentSkillsTabVariants({ active: activeTab === "installed" })}
    >
      <span>{labels.tabInstalled}</span>
      <span className="font-mono text-[10.5px] tabular-nums">
        {formatAgentSkillsCount(installedCount, formatValue)}
      </span>
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={activeTab === "discover"}
      aria-controls={panelId}
      onClick={() => onTabChange("discover")}
      className={agentSkillsTabVariants({ active: activeTab === "discover" })}
    >
      <span>{labels.tabDiscover}</span>
      <span className="font-mono text-[10.5px] tabular-nums">
        {formatAgentSkillsCount(discoverCount, formatValue)}
      </span>
    </button>
  </div>
);

const AgentSkillsSearchBox = ({
  searchQuery,
  labels,
  onSearchChange,
}: {
  searchQuery: string;
  labels: AgentSkillsScreenLabels;
  onSearchChange: (query: string) => void;
}) => {
  const searchId = useId();
  return (
    <div className="relative w-full @[640px]:max-w-xs">
      <label htmlFor={searchId} className="sr-only">
        {labels.searchLabel}
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        id={searchId}
        type="search"
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder={labels.searchPlaceholder}
        className={`${agentSkillsInputClass} pl-8`}
      />
    </div>
  );
};

export interface AgentSkillsHeaderProps {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  activeTab: AgentSkillsTab;
  installedCount: number;
  enabledCount: number;
  discoverCount: number;
  searchQuery: string;
  panelId: string;
  labels: AgentSkillsScreenLabels;
  formatValue?: (val: number) => string;
  onTabChange: (tab: AgentSkillsTab) => void;
  onSearchChange: (query: string) => void;
}

export const AgentSkillsHeader = (props: AgentSkillsHeaderProps) => (
  <header data-slot="agent-skills-header" className={agentSkillsHeaderClass}>
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <AgentSkillsTitleBlock
        title={props.title}
        subtitle={props.subtitle}
        workspaceName={props.workspaceName}
        labels={props.labels}
      />
      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
        <span className="inline-flex h-7 items-center rounded-[5px] bg-secondary/75 px-2 font-mono text-[11px] font-medium text-foreground tabular-nums">
          {props.labels.installedCountBadge(
            formatAgentSkillsCount(props.installedCount, props.formatValue),
          )}
        </span>
        <span className="inline-flex h-7 items-center rounded-[5px] bg-success/12 px-2 font-mono text-[11px] font-medium text-success tabular-nums">
          {props.labels.enabledCountBadge(
            formatAgentSkillsCount(props.enabledCount, props.formatValue),
          )}
        </span>
      </div>
    </div>
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <AgentSkillsTabBar
        activeTab={props.activeTab}
        installedCount={props.installedCount}
        discoverCount={props.discoverCount}
        panelId={props.panelId}
        labels={props.labels}
        formatValue={props.formatValue}
        onTabChange={props.onTabChange}
      />
      <AgentSkillsSearchBox
        searchQuery={props.searchQuery}
        labels={props.labels}
        onSearchChange={props.onSearchChange}
      />
    </div>
  </header>
);
