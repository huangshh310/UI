import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export type SettingsPrivacyDeviceKind = "desktop" | "mobile" | "web";

export interface SettingsPrivacyNavSection {
  id: string;
  label: string;
  group?: string;
  badge?: string;
  description?: string;
}

export interface SettingsPrivacyPreferenceItem {
  id: string;
  title: string;
  description?: string;
  enabled: boolean;
  impactNote?: string;
  policyHref?: string;
}

export interface SettingsPrivacySessionItem {
  id: string;
  device: string;
  platform?: string;
  deviceKind?: SettingsPrivacyDeviceKind;
  location: string;
  ipAddress?: string;
  lastActiveAt: string;
  current?: boolean;
}

export interface SettingsPrivacySharedChatItem {
  id: string;
  title: string;
  shareUrl: string;
  sharedAt: string;
  viewCount?: number;
  expiresAt?: string;
}

export interface SettingsPrivacyDangerZone {
  exportDescription?: string;
  lastExportAt?: string;
  deleteDescription?: string;
  confirmPhrase?: string;
  totalChatsCount?: number;
}

export interface SettingsPrivacyScreenData {
  title?: string;
  subtitle?: string;
  settingsNavTitle?: string;
  settingsSections?: readonly SettingsPrivacyNavSection[];
  activeSettingsSection?: string;
  preferences?: readonly SettingsPrivacyPreferenceItem[];
  sessions?: readonly SettingsPrivacySessionItem[];
  sharedChats?: readonly SettingsPrivacySharedChatItem[];
  dangerZone?: SettingsPrivacyDangerZone;
}

export interface SettingsPrivacyScreenLabels extends DataStateLabels {
  defaultTitle: string;
  settingsNavLabel: string;
  settingsNavHeading: string;
  preferencesSectionTitle: string;
  preferencesSectionDescription: string;
  policyLinkLabel: string;
  enabledBadge: string;
  disabledBadge: string;
  sessionsSectionTitle: string;
  sessionsSectionDescription: string;
  sessionsCount: (count: string) => string;
  currentSessionBadge: string;
  lastActivePrefix: (time: string) => string;
  revokeSessionAction: string;
  revokeSessionAriaLabel: (device: string) => string;
  sessionsEmpty: string;
  sharesSectionTitle: string;
  sharesSectionDescription: string;
  sharesCount: (count: string) => string;
  openShareLinkLabel: (title: string) => string;
  invalidShareLinkBadge: string;
  shareViewsCount: (count: string) => string;
  shareExpiresPrefix: (time: string) => string;
  revokeShareAction: string;
  revokeShareAriaLabel: (title: string) => string;
  sharesEmpty: string;
  dangerSectionTitle: string;
  dangerSectionDescription: string;
  exportTitle: string;
  exportDescription: string;
  exportAction: string;
  exportedHint: string;
  deleteAllTitle: string;
  deleteAllDescription: string;
  deleteAllCountSuffix: (count: string) => string;
  deleteAllTriggerAction: string;
  deleteDialogTitle: string;
  deleteDialogDescription: (phrase: string) => string;
  deleteConfirmInputLabel: string;
  deleteConfirmPlaceholder: (phrase: string) => string;
  deleteConfirmAction: string;
  cancelAction: string;
  deletedAllHint: string;
  defaultConfirmPhrase: string;
}

export interface SettingsPrivacyScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeSettingsSection?: string;
  defaultActiveSettingsSection?: string;
  onSelectSettingsSection?: (sectionId: string) => void;
  onTogglePreference?: (preferenceId: string, enabled: boolean) => void;
  onRevokeSession?: (sessionId: string) => void;
  onRevokeShare?: (shareId: string) => void;
  onExportChats?: () => void;
  onDeleteAllChats?: () => void;
  formatValue?: (value: number) => string;
  labels?: Partial<SettingsPrivacyScreenLabels>;
}

export type SettingsPrivacyScreenProps<TSource = SettingsPrivacyScreenData> =
  SettingsPrivacyScreenBaseProps & DataSourceProps<SettingsPrivacyScreenData, TSource>;
