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
  <div className="flex min-w-0 items-start gap-2.5">
    <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
      <Blocks className="size-4" aria-hidden="true" />
    </span>
    <div className="flex min-w-0 flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 text-lg font-semibold text-foreground">
          {title ?? labels.defaultTitle}
        </h2>
        {workspaceName && (
          <span className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[11px] font-medium text-foreground">
            {workspaceName}
          </span>
        )}
      </div>
      <p className="m-0 text-xs text-muted-foreground">{subtitle ?? labels.defaultSubtitle}</p>
    </div>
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
      <span className="font-mono text-[11px] tabular-nums">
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
      <span className="font-mono text-[11px] tabular-nums">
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
    <div className="relative w-full @[700px]:max-w-xs">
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
    <div className="flex flex-wrap items-start justify-between gap-3">
      <AgentSkillsTitleBlock
        title={props.title}
        subtitle={props.subtitle}
        workspaceName={props.workspaceName}
        labels={props.labels}
      />
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-foreground tabular-nums">
          {props.labels.installedCountBadge(
            formatAgentSkillsCount(props.installedCount, props.formatValue),
          )}
        </span>
        <span className="inline-flex items-center rounded-full bg-success/12 px-2.5 py-1 text-[11px] font-medium text-success tabular-nums">
          {props.labels.enabledCountBadge(
            formatAgentSkillsCount(props.enabledCount, props.formatValue),
          )}
        </span>
      </div>
    </div>
    <div className="flex flex-col gap-2.5 @[700px]:flex-row @[700px]:items-center @[700px]:justify-between">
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
