"use client";

import { useId } from "react";
import {
  groupSettingsSecuritySections,
  type SettingsSecurityNavGroup,
} from "./settings-security-screen.a-model.js";
import type {
  SettingsSecurityNavSection,
  SettingsSecurityScreenLabels,
} from "./settings-security-screen.types.js";
import { settingsSecurityNavItemVariants } from "./settings-security-screen.variants.js";

export interface SettingsSecuritySidebarProps {
  heading?: string;
  sections: readonly SettingsSecurityNavSection[];
  activeSectionId: string;
  labels: SettingsSecurityScreenLabels;
  onSelectSection: (sectionId: string) => void;
}

const SettingsSecurityNavGroupBlock = ({
  group,
  activeSectionId,
  onSelectSection,
}: {
  group: SettingsSecurityNavGroup;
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
            className={settingsSecurityNavItemVariants({ active: isActive })}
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

export const SettingsSecuritySidebar = ({
  heading,
  sections,
  activeSectionId,
  labels,
  onSelectSection,
}: SettingsSecuritySidebarProps) => {
  const navId = useId();
  if (sections.length === 0) return null;
  const groups = groupSettingsSecuritySections(sections);

  return (
    <div
      data-slot="settings-security-sidebar"
      className="box-border flex shrink-0 flex-col gap-3 border-b border-border/50 bg-secondary/30 p-3 @[760px]:border-r @[760px]:border-b-0 @[760px]:p-4"
    >
      <p className="m-0 px-2 text-xs font-semibold text-foreground">
        {heading ?? labels.settingsNavHeading}
      </p>
      <nav aria-label={`${labels.settingsNavLabel} (${navId})`} className="flex flex-col gap-3">
        {groups.map((group) => (
          <SettingsSecurityNavGroupBlock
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

export interface SettingsSecurityHeaderProps {
  title?: string;
  subtitle?: string;
  labels: SettingsSecurityScreenLabels;
}

export const SettingsSecurityHeader = ({
  title,
  subtitle,
  labels,
}: SettingsSecurityHeaderProps) => (
  <header
    data-slot="settings-security-header"
    className="flex flex-col gap-1 border-b border-border/50 pb-4"
  >
    <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
      {title ?? labels.defaultTitle}
    </h2>
    {subtitle && <p className="m-0 text-xs text-muted-foreground">{subtitle}</p>}
  </header>
);
