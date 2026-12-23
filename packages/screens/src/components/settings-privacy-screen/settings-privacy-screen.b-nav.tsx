"use client";

import { useId } from "react";
import {
  groupSettingsPrivacySections,
  type SettingsPrivacyNavGroup,
} from "./settings-privacy-screen.a-model.js";
import type {
  SettingsPrivacyNavSection,
  SettingsPrivacyScreenLabels,
} from "./settings-privacy-screen.types.js";
import { settingsPrivacyNavItemVariants } from "./settings-privacy-screen.variants.js";

export interface SettingsPrivacySidebarProps {
  heading?: string;
  sections: readonly SettingsPrivacyNavSection[];
  activeSectionId: string;
  labels: SettingsPrivacyScreenLabels;
  onSelectSection: (sectionId: string) => void;
}

const SettingsPrivacyNavGroupBlock = ({
  group,
  activeSectionId,
  onSelectSection,
}: {
  group: SettingsPrivacyNavGroup;
  activeSectionId: string;
  onSelectSection: (sectionId: string) => void;
}) => (
  <div className="flex flex-col gap-1">
    {group.group && (
      <p className="m-0 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
        {group.group}
      </p>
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
            className={settingsPrivacyNavItemVariants({ active: isActive })}
          >
            <span className="truncate">{item.label}</span>
            {item.badge && (
              <span className="shrink-0 rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  </div>
);

export const SettingsPrivacySidebar = ({
  heading,
  sections,
  activeSectionId,
  labels,
  onSelectSection,
}: SettingsPrivacySidebarProps) => {
  const navId = useId();
  if (sections.length === 0) return null;
  const groups = groupSettingsPrivacySections(sections);

  return (
    <div
      data-slot="settings-privacy-sidebar"
      className="box-border flex shrink-0 flex-col gap-3 border-b border-border/50 bg-secondary/25 p-3 @[760px]:border-r @[760px]:border-b-0 @[760px]:p-4"
    >
      <p className="m-0 px-2.5 text-xs font-semibold text-foreground">
        {heading ?? labels.settingsNavHeading}
      </p>
      <nav aria-label={`${labels.settingsNavLabel} (${navId})`} className="flex flex-col gap-3">
        {groups.map((group) => (
          <SettingsPrivacyNavGroupBlock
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

export interface SettingsPrivacyHeaderProps {
  title?: string;
  subtitle?: string;
  labels: SettingsPrivacyScreenLabels;
}

export const SettingsPrivacyHeader = ({ title, subtitle, labels }: SettingsPrivacyHeaderProps) => (
  <header
    data-slot="settings-privacy-header"
    className="flex flex-col gap-1 border-b border-border/50 pb-5"
  >
    <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
      {title ?? labels.defaultTitle}
    </h2>
    {subtitle && <p className="m-0 text-xs text-muted-foreground">{subtitle}</p>}
  </header>
);
