"use client";

import { useId } from "react";
import {
  groupSettingsProfileSections,
  type SettingsProfileNavGroup,
} from "./settings-profile-screen.a-model.js";
import type {
  SettingsProfileNavSection,
  SettingsProfileScreenLabels,
} from "./settings-profile-screen.types.js";
import { settingsProfileNavItemVariants } from "./settings-profile-screen.variants.js";

export interface SettingsProfileSidebarProps {
  heading?: string;
  sections: readonly SettingsProfileNavSection[];
  activeSectionId: string;
  labels: SettingsProfileScreenLabels;
  onSelectSection: (sectionId: string) => void;
}

const SettingsProfileNavGroupBlock = ({
  group,
  activeSectionId,
  onSelectSection,
}: {
  group: SettingsProfileNavGroup;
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
            className={settingsProfileNavItemVariants({ active: isActive })}
          >
            <span className="truncate">{item.label}</span>
            {item.badge && (
              <span className="shrink-0 rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  </div>
);

export const SettingsProfileSidebar = ({
  heading,
  sections,
  activeSectionId,
  labels,
  onSelectSection,
}: SettingsProfileSidebarProps) => {
  const navId = useId();
  if (sections.length === 0) return null;
  const groups = groupSettingsProfileSections(sections);

  return (
    <div
      data-slot="settings-profile-sidebar"
      className="box-border flex shrink-0 flex-col gap-3 border-b border-border/50 bg-secondary/35 p-3 @[760px]:border-r @[760px]:border-b-0 @[760px]:p-4"
    >
      <p className="m-0 px-2 text-xs font-semibold text-foreground">
        {heading ?? labels.settingsNavHeading}
      </p>
      <nav aria-label={`${labels.settingsNavLabel} (${navId})`} className="flex flex-col gap-3">
        {groups.map((group) => (
          <SettingsProfileNavGroupBlock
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

export interface SettingsProfileHeaderProps {
  title?: string;
  subtitle?: string;
  labels: SettingsProfileScreenLabels;
}

export const SettingsProfileHeader = ({ title, subtitle, labels }: SettingsProfileHeaderProps) => (
  <header
    data-slot="settings-profile-header"
    className="flex flex-col gap-1 border-b border-border/50 pb-4"
  >
    <h2 className="m-0 text-lg font-semibold tracking-tight text-foreground">
      {title ?? labels.defaultTitle}
    </h2>
    {subtitle && <p className="m-0 text-xs text-muted-foreground">{subtitle}</p>}
  </header>
);
