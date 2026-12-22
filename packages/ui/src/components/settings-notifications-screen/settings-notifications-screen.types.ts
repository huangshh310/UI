import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type SettingsNotificationChannel = "email" | "mobile" | "both" | "inbox";

export interface SettingsNotificationsNavSection {
  id: string;
  label: string;
  group?: string;
  badge?: string;
  description?: string;
}

export interface SettingsNotificationsDigestConfig {
  enabled: boolean;
  sendTime: string;
  timezone?: string;
}

export interface SettingsNotificationsQuietHoursConfig {
  enabled: boolean;
  startTime: string;
  endTime: string;
  allowUrgent?: boolean;
}

export interface SettingsNotificationCategoryItem {
  id: string;
  title: string;
  description?: string;
  group?: string;
  channel: SettingsNotificationChannel;
  critical?: boolean;
  helpHref?: string;
}

export interface SettingsNotificationsScreenData {
  title?: string;
  subtitle?: string;
  settingsNavTitle?: string;
  settingsSections?: readonly SettingsNotificationsNavSection[];
  activeSettingsSection?: string;
  digest?: SettingsNotificationsDigestConfig;
  digestTimeOptions?: readonly string[];
  categories?: readonly SettingsNotificationCategoryItem[];
  quietHours?: SettingsNotificationsQuietHoursConfig;
  quietTimeOptions?: readonly string[];
}

export interface SettingsNotificationsScreenLabels extends DataStateLabels {
  defaultTitle: string;
  settingsNavLabel: string;
  settingsNavHeading: string;
  digestSectionTitle: string;
  digestSectionDescription: string;
  digestToggleLabel: string;
  digestTimeLabel: string;
  digestTimezonePrefix: (timezone: string) => string;
  digestSaveAction: string;
  digestSavedHint: string;
  digestEnabledBadge: string;
  digestDisabledBadge: string;
  matrixSectionTitle: string;
  matrixSectionDescription: string;
  matrixCategoryColumn: string;
  matrixCountSummary: (count: string) => string;
  channelEmail: string;
  channelMobile: string;
  channelBoth: string;
  channelInbox: string;
  channelCellAriaLabel: (category: string, channel: string) => string;
  criticalBadge: string;
  learnMoreLabel: string;
  quietHoursSectionTitle: string;
  quietHoursSectionDescription: string;
  quietHoursToggleLabel: string;
  quietStartLabel: string;
  quietEndLabel: string;
  quietUrgentToggleLabel: string;
  quietUrgentDescription: string;
  quietActiveBadge: (start: string, end: string) => string;
  quietInactiveBadge: string;
}

export interface SettingsNotificationsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeSettingsSection?: string;
  defaultActiveSettingsSection?: string;
  onSelectSettingsSection?: (sectionId: string) => void;
  digest?: SettingsNotificationsDigestConfig;
  defaultDigest?: SettingsNotificationsDigestConfig;
  onSaveDigest?: (config: SettingsNotificationsDigestConfig) => void;
  channelOverrides?: Readonly<Record<string, SettingsNotificationChannel>>;
  onChangeChannel?: (categoryId: string, channel: SettingsNotificationChannel) => void;
  quietHours?: SettingsNotificationsQuietHoursConfig;
  defaultQuietHours?: SettingsNotificationsQuietHoursConfig;
  onChangeQuietHours?: (config: SettingsNotificationsQuietHoursConfig) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<SettingsNotificationsScreenLabels>;
}

export type SettingsNotificationsScreenProps<TSource = SettingsNotificationsScreenData> =
  SettingsNotificationsScreenBaseProps & DataSourceProps<SettingsNotificationsScreenData, TSource>;
