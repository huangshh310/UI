import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type SettingsProfileTimeFormat = "24h" | "12h";

export type SettingsProfileWeekStart = "monday" | "sunday";

export type SettingsProfilePasswordError =
  "current_required" | "too_short" | "same_as_current" | "mismatch";

export interface SettingsProfileNavSection {
  id: string;
  label: string;
  group?: string;
  badge?: string;
  description?: string;
}

export interface SettingsProfileTimezoneOption {
  value: string;
  label: string;
  offset?: string;
}

export interface SettingsProfileBasicInfo {
  avatarInitials: string;
  avatarUrl?: string;
  fullName: string;
  roleTitle: string;
  email: string;
  emailVerified?: boolean;
}

export interface SettingsProfileTimePreferences {
  timezone: string;
  timeFormat: SettingsProfileTimeFormat;
  weekStart: SettingsProfileWeekStart;
}

export interface SettingsProfilePersonalContext {
  summary: string;
  guidelines?: string;
  maxLength?: number;
  updatedAt?: string;
}

export interface SettingsProfilePasswordPolicy {
  minLength?: number;
  lastChangedAt?: string;
}

export interface SettingsProfileSavePayload {
  avatarInitials: string;
  fullName: string;
  roleTitle: string;
  email: string;
}

export type SettingsProfileTimePreferencesPayload = SettingsProfileTimePreferences;

export interface SettingsProfilePersonalContextPayload {
  summary: string;
}

export interface SettingsProfilePasswordUpdatePayload {
  currentPassword: string;
  newPassword: string;
}

export interface SettingsProfileScreenData {
  title?: string;
  subtitle?: string;
  settingsNavTitle?: string;
  settingsSections?: readonly SettingsProfileNavSection[];
  activeSettingsSection?: string;
  profile?: SettingsProfileBasicInfo;
  timePreferences?: SettingsProfileTimePreferences;
  timezoneOptions?: readonly SettingsProfileTimezoneOption[];
  personalContext?: SettingsProfilePersonalContext;
  passwordPolicy?: SettingsProfilePasswordPolicy;
}

export interface SettingsProfileScreenLabels extends DataStateLabels {
  defaultTitle: string;
  settingsNavLabel: string;
  settingsNavHeading: string;
  profileSectionTitle: string;
  profileSectionDescription: string;
  profileFieldsetLegend: string;
  avatarFieldLabel: string;
  avatarFieldHint: string;
  avatarInitialsPlaceholder: string;
  fullNameFieldLabel: string;
  fullNamePlaceholder: string;
  roleTitleFieldLabel: string;
  roleTitlePlaceholder: string;
  emailFieldLabel: string;
  emailPlaceholder: string;
  emailVerifiedBadge: string;
  profileNameRequiredError: string;
  profileEmailInvalidError: string;
  saveProfileAction: string;
  profileSavedHint: string;
  timeSectionTitle: string;
  timeSectionDescription: string;
  timezoneFieldLabel: string;
  timeFormatFieldLabel: string;
  timeFormat24hLabel: string;
  timeFormat12hLabel: string;
  weekStartFieldLabel: string;
  weekStartMondayLabel: string;
  weekStartSundayLabel: string;
  saveTimePreferencesAction: string;
  timePreferencesSavedHint: string;
  contextSectionTitle: string;
  contextSectionDescription: string;
  contextFieldLabel: string;
  contextFieldPlaceholder: string;
  contextUpdatedPrefix: (time: string) => string;
  contextCharCount: (current: string, max: string) => string;
  savePersonalContextAction: string;
  personalContextSavedHint: string;
  passwordSectionTitle: string;
  passwordSectionDescription: string;
  passwordFieldsetLegend: string;
  passwordLastChangedPrefix: (time: string) => string;
  currentPasswordLabel: string;
  currentPasswordPlaceholder: string;
  newPasswordLabel: string;
  newPasswordPlaceholder: string;
  confirmPasswordLabel: string;
  confirmPasswordPlaceholder: string;
  passwordMinLengthHint: (minLength: string) => string;
  passwordCurrentRequiredError: string;
  passwordTooShortError: (minLength: string) => string;
  passwordSameAsCurrentError: string;
  passwordMismatchError: string;
  updatePasswordAction: string;
  passwordUpdatedHint: string;
}

export interface SettingsProfileScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeSettingsSection?: string;
  defaultActiveSettingsSection?: string;
  onSelectSettingsSection?: (sectionId: string) => void;
  onSaveProfile?: (payload: SettingsProfileSavePayload) => void;
  onSaveTimePreferences?: (payload: SettingsProfileTimePreferencesPayload) => void;
  onSavePersonalContext?: (payload: SettingsProfilePersonalContextPayload) => void;
  onUpdatePassword?: (payload: SettingsProfilePasswordUpdatePayload) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<SettingsProfileScreenLabels>;
}

export type SettingsProfileScreenProps<TSource = SettingsProfileScreenData> =
  SettingsProfileScreenBaseProps & DataSourceProps<SettingsProfileScreenData, TSource>;
