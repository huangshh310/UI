"use client";

import { useId } from "react";
import {
  groupSettingsBillingSections,
  type SettingsBillingNavGroup,
} from "./settings-billing-screen.a-model.js";
import type {
  SettingsBillingNavSection,
  SettingsBillingScreenLabels,
} from "./settings-billing-screen.types.js";
import { settingsBillingNavItemVariants } from "./settings-billing-screen.variants.js";

export interface SettingsBillingSidebarProps {
  heading?: string;
  sections: readonly SettingsBillingNavSection[];
  activeSectionId: string;
  labels: SettingsBillingScreenLabels;
  onSelectSection: (sectionId: string) => void;
}

const SettingsBillingNavGroupBlock = ({
  group,
  activeSectionId,
  onSelectSection,
}: {
  group: SettingsBillingNavGroup;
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
            className={settingsBillingNavItemVariants({ active: isActive })}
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

export const SettingsBillingSidebar = ({
  heading,
  sections,
  activeSectionId,
  labels,
  onSelectSection,
}: SettingsBillingSidebarProps) => {
  const navId = useId();
  if (sections.length === 0) return null;
  const groups = groupSettingsBillingSections(sections);

  return (
    <div
      data-slot="settings-billing-sidebar"
      className="box-border flex shrink-0 flex-col gap-3 border-b border-border/50 bg-secondary/35 p-3 @[760px]:border-r @[760px]:border-b-0 @[760px]:p-4"
    >
      <p className="m-0 px-2 text-xs font-semibold text-foreground">
        {heading ?? labels.settingsNavHeading}
      </p>
      <nav aria-label={`${labels.settingsNavLabel} (${navId})`} className="flex flex-col gap-3">
        {groups.map((group) => (
          <SettingsBillingNavGroupBlock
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

export interface SettingsBillingHeaderProps {
  title?: string;
  subtitle?: string;
  labels: SettingsBillingScreenLabels;
}

export const SettingsBillingHeader = ({ title, subtitle, labels }: SettingsBillingHeaderProps) => (
  <header
    data-slot="settings-billing-header"
    className="flex flex-col gap-1 border-b border-border/50 pb-4"
  >
    <h2 className="m-0 text-lg font-semibold tracking-tight text-foreground">
      {title ?? labels.defaultTitle}
    </h2>
    {subtitle && <p className="m-0 text-xs text-muted-foreground">{subtitle}</p>}
  </header>
);
