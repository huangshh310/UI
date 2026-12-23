"use client";

import { useId } from "react";
import {
  groupSettingsTeamsSections,
  type SettingsTeamsNavGroup,
} from "./settings-teams-screen.a-model.js";
import type {
  SettingsTeamsNavSection,
  SettingsTeamsScreenLabels,
  SettingsTeamsViewTab,
} from "./settings-teams-screen.types.js";
import {
  settingsTeamsNavItemVariants,
  settingsTeamsTabBtnVariants,
} from "./settings-teams-screen.variants.js";

export interface SettingsTeamsSidebarProps {
  heading?: string;
  sections: readonly SettingsTeamsNavSection[];
  activeSectionId: string;
  labels: SettingsTeamsScreenLabels;
  onSelectSection: (sectionId: string) => void;
}

const SettingsTeamsNavGroupBlock = ({
  group,
  activeSectionId,
  onSelectSection,
}: {
  group: SettingsTeamsNavGroup;
  activeSectionId: string;
  onSelectSection: (sectionId: string) => void;
}) => (
  <div className="flex flex-col gap-1">
    {group.group && (
      <p className="m-0 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{group.group}</p>
    )}
    <div className="flex flex-wrap gap-1 @[760px]:flex-col">
      {group.items.map((item) => {
        const isActive = item.id === activeSectionId;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onClick={() => onSelectSection(item.id)}
            className={settingsTeamsNavItemVariants({ active: isActive })}
          >
            <span className="truncate">{item.label}</span>
            {item.badge && (
              <span className="shrink-0 rounded-[5px] bg-secondary/70 px-1.5 py-0.5 font-mono text-[10.5px] leading-none text-muted-foreground tabular-nums">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  </div>
);

export const SettingsTeamsSidebar = ({
  heading,
  sections,
  activeSectionId,
  labels,
  onSelectSection,
}: SettingsTeamsSidebarProps) => {
  const navId = useId();
  if (sections.length === 0) return null;
  const groups = groupSettingsTeamsSections(sections);

  return (
    <div
      data-slot="settings-teams-sidebar"
      className="box-border flex shrink-0 flex-col gap-3 border-b border-border/50 bg-secondary/30 p-3 @[760px]:border-r @[760px]:border-b-0 @[760px]:p-4"
    >
      <p className="m-0 px-2 text-xs font-semibold text-foreground">
        {heading ?? labels.settingsNavHeading}
      </p>
      <nav aria-label={`${labels.settingsNavLabel} (${navId})`} className="flex flex-col gap-3">
        {groups.map((group) => (
          <SettingsTeamsNavGroupBlock
            key={group.group || "default"}
            group={group}
            activeSectionId={activeSectionId}
            onSelectSection={onSelectSection}
          />
        ))}
      </nav>
    </div>
  );
};

export interface SettingsTeamsHeaderProps {
  title?: string;
  subtitle?: string;
  activeTab: SettingsTeamsViewTab;
  labels: SettingsTeamsScreenLabels;
  onTabChange: (tab: SettingsTeamsViewTab) => void;
}

const VIEW_TABS: readonly SettingsTeamsViewTab[] = ["all", "members", "teams"];

const resolveTabLabel = (tab: SettingsTeamsViewTab, labels: SettingsTeamsScreenLabels): string => {
  if (tab === "members") return labels.tabMembers;
  if (tab === "teams") return labels.tabTeams;
  return labels.tabAll;
};

export const SettingsTeamsHeader = ({
  title,
  subtitle,
  activeTab,
  labels,
  onTabChange,
}: SettingsTeamsHeaderProps) => (
  <header
    data-slot="settings-teams-header"
    className="flex flex-wrap items-end justify-between gap-3 border-b border-border/50 pb-4"
  >
    <div className="flex min-w-0 flex-col gap-1">
      <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
        {title ?? labels.defaultTitle}
      </h2>
      {subtitle && <p className="m-0 text-xs text-muted-foreground">{subtitle}</p>}
    </div>
    <div
      role="tablist"
      aria-label={labels.viewTabsLabel}
      className="inline-flex items-center gap-1 rounded-[10px] bg-secondary/45 p-1"
    >
      {VIEW_TABS.map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={activeTab === tab}
          onClick={() => onTabChange(tab)}
          className={settingsTeamsTabBtnVariants({ active: activeTab === tab })}
        >
          {resolveTabLabel(tab, labels)}
        </button>
      ))}
    </div>
  </header>
);
