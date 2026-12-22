"use client";

import { Code2, FileText, Globe, LayoutPanelTop, Mic, Terminal, Wrench } from "lucide-react";
import { formatSettingsPreferencesNumber } from "./settings-preferences-screen.a-model.js";
import type {
  SettingsPreferencesScreenLabels,
  SettingsPreferencesToolIconKey,
  SettingsPreferencesToolItem,
} from "./settings-preferences-screen.types.js";
import {
  settingsPreferencesCardClass,
  settingsPreferencesSwitchThumbVariants,
  settingsPreferencesSwitchTrackVariants,
  settingsPreferencesToolTileVariants,
} from "./settings-preferences-screen.variants.js";

const renderPrefToolIcon = (iconKey?: SettingsPreferencesToolIconKey) => {
  if (iconKey === "search") return <Globe className="size-4" aria-hidden="true" />;
  if (iconKey === "code") return <Code2 className="size-4" aria-hidden="true" />;
  if (iconKey === "canvas") return <LayoutPanelTop className="size-4" aria-hidden="true" />;
  if (iconKey === "voice") return <Mic className="size-4" aria-hidden="true" />;
  if (iconKey === "files") return <FileText className="size-4" aria-hidden="true" />;
  if (iconKey === "terminal") return <Terminal className="size-4" aria-hidden="true" />;
  return <Wrench className="size-4" aria-hidden="true" />;
};

const PrefToolSwitchTile = ({
  tool,
  labels,
  onToggle,
}: {
  tool: SettingsPreferencesToolItem;
  labels: SettingsPreferencesScreenLabels;
  onToggle: () => void;
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={tool.enabled}
    data-slot="settings-preferences-tool-tile"
    data-tool-id={tool.id}
    onClick={onToggle}
    className={settingsPreferencesToolTileVariants({ enabled: tool.enabled })}
  >
    <div className="flex w-full items-start justify-between gap-2">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
        {renderPrefToolIcon(tool.iconKey)}
      </span>
      <span className={settingsPreferencesSwitchTrackVariants({ checked: tool.enabled })}>
        <span className={settingsPreferencesSwitchThumbVariants({ checked: tool.enabled })} />
      </span>
    </div>
    <div className="flex min-w-0 flex-col gap-1">
      <div className="flex items-center gap-1.5">
        <span className="truncate text-xs font-semibold text-foreground">{tool.name}</span>
        {tool.badge && (
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            {tool.badge}
          </span>
        )}
      </div>
      {tool.description && <p className="m-0 text-xs text-muted-foreground">{tool.description}</p>}
      <span className="text-[11px] font-medium text-muted-foreground">
        {tool.enabled ? labels.toolEnabledLabel : labels.toolDisabledLabel}
      </span>
    </div>
  </button>
);

export interface SettingsPreferencesToolsSectionProps {
  tools: readonly SettingsPreferencesToolItem[];
  labels: SettingsPreferencesScreenLabels;
  formatValue?: (value: number) => string;
  onToggleTool: (toolId: string, enabled: boolean) => void;
}

export const SettingsPreferencesToolsSection = ({
  tools,
  labels,
  formatValue,
  onToggleTool,
}: SettingsPreferencesToolsSectionProps) => {
  if (tools.length === 0) return null;
  const enabledCount = tools.filter((item) => item.enabled).length;

  return (
    <section
      data-slot="settings-preferences-tools-section"
      className={settingsPreferencesCardClass}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h2 className="m-0 text-sm font-semibold text-foreground">{labels.toolsSectionTitle}</h2>
          <p className="m-0 text-xs text-muted-foreground">{labels.toolsSectionDescription}</p>
        </div>
        <span className="inline-flex shrink-0 items-center rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[11px] font-medium text-secondary-foreground">
          {labels.toolsEnabledSummary(
            formatSettingsPreferencesNumber(enabledCount, formatValue),
            formatSettingsPreferencesNumber(tools.length, formatValue),
          )}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-2.5 @[620px]:grid-cols-2">
        {tools.map((tool) => (
          <PrefToolSwitchTile
            key={tool.id}
            tool={tool}
            labels={labels}
            onToggle={() => onToggleTool(tool.id, !tool.enabled)}
          />
        ))}
      </div>
    </section>
  );
};
