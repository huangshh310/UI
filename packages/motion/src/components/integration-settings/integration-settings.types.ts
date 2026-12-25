import type { ComponentProps, ReactNode } from "react";

export type IntegrationSettingsSurface = "clean" | "classic";

export interface IntegrationSettingsValues {
  enabled: boolean;
  apiKey: string;
  siteUrl: string;
  timeZone: string;
}

export interface IntegrationSettingsLabels {
  paused: string;
  toggleLabel: string;
  apiKey: string;
  generateKey: string;
  generatingKey: string;
  hideKey: string;
  showKey: string;
  copyKey: string;
  regenerateKey: string;
  keyShownOnce: string;
  keyCopied: string;
  siteAddress: string;
  sitePlaceholder: string;
  siteError: string;
  timeZone: string;
  timeZoneSearch: string;
  timeZoneEmpty: string;
  unsavedChanges: string;
  discard: string;
  save: string;
  saving: string;
}

export interface IntegrationSettingsProps extends Omit<
  ComponentProps<"section">,
  "onSave" | "onToggle" | "defaultValue"
> {
  name: string;
  logo?: ReactNode;
  count?: number;
  meta?: string;
  values?: Partial<IntegrationSettingsValues>;
  defaultValues?: Partial<IntegrationSettingsValues>;
  siteHint?: string;
  timeZones?: readonly string[];
  onGenerateKey?: () => string | Promise<string>;
  onSave?: (values: IntegrationSettingsValues) => void | Promise<void>;
  onDiscard?: () => void;
  onToggle?: (enabled: boolean) => void;
  disabled?: boolean;
  surface?: IntegrationSettingsSurface;
  labels?: Partial<IntegrationSettingsLabels>;
}
