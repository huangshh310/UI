"use client";

import { useId } from "react";
import {
  groupSettingsNotificationsSections,
  type SettingsNotificationsNavGroup,
} from "./settings-notifications-screen.a-model.js";
import type {
  SettingsNotificationsNavSection,
  SettingsNotificationsScreenLabels,
} from "./settings-notifications-screen.types.js";
import { settingsNotificationsNavItemVariants } from "./settings-notifications-screen.variants.js";

export interface SettingsNotificationsSidebarProps {
  heading?: string;
  sections: readonly SettingsNotificationsNavSection[];
  activeSectionId: string;
  labels: SettingsNotificationsScreenLabels;
  onSelectSection: (sectionId: string) => void;
}

const SettingsNotificationsNavGroupBlock = ({
  group,
  activeSectionId,
  onSelectSection,
}: {
  group: SettingsNotificationsNavGroup;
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
            className={settingsNotificationsNavItemVariants({ active: isActive })}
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

export const SettingsNotificationsSidebar = ({
  heading,
  sections,
  activeSectionId,
  labels,
  onSelectSection,
}: SettingsNotificationsSidebarProps) => {
  const navId = useId();
  if (sections.length === 0) return null;
  const groups = groupSettingsNotificationsSections(sections);

  return (
    <div
      data-slot="settings-notifications-sidebar"
      className="box-border flex shrink-0 flex-col gap-3 border-b border-border/50 bg-secondary/25 p-3 @[760px]:border-r @[760px]:border-b-0 @[760px]:p-4"
    >
      <p className="m-0 px-2.5 text-xs font-semibold text-foreground">
        {heading ?? labels.settingsNavHeading}
      </p>
      <nav aria-label={`${labels.settingsNavLabel} (${navId})`} className="flex flex-col gap-3">
        {groups.map((group) => (
          <SettingsNotificationsNavGroupBlock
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

export interface SettingsNotificationsHeaderProps {
  title?: string;
  subtitle?: string;
  labels: SettingsNotificationsScreenLabels;
}

export const SettingsNotificationsHeader = ({
  title,
  subtitle,
  labels,
}: SettingsNotificationsHeaderProps) => (
  <header
    data-slot="settings-notifications-header"
    className="flex flex-col gap-1 border-b border-border/50 pb-5"
  >
    <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
      {title ?? labels.defaultTitle}
    </h2>
    {subtitle && <p className="m-0 text-xs text-muted-foreground">{subtitle}</p>}
  </header>
);
