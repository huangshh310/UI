import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export type SettingsPreferencesThemeMode = "system" | "light" | "dark";

export type SettingsPreferencesToolIconKey =
  "search" | "code" | "canvas" | "voice" | "files" | "terminal";

export interface SettingsPreferencesNavSection {
  id: string;
  label: string;
  group?: string;
  badge?: string;
  description?: string;
}

export interface SettingsPreferencesModelOption {
  id: string;
  name: string;
  description?: string;
  badge?: string;
  latencyHint?: string;
  isAuto?: boolean;
}

export interface SettingsPreferencesLanguageOption {
  id: string;
  label: string;
  nativeLabel?: string;
  region?: string;
}

export interface SettingsPreferencesToolItem {
  id: string;
  name: string;
  description?: string;
  enabled: boolean;
  category?: string;
  badge?: string;
  iconKey?: SettingsPreferencesToolIconKey;
}

export interface SettingsPreferencesMemoryItem {
  id: string;
  content: string;
  category?: string;
  updatedAt?: string;
  source?: string;
  sourceHref?: string;
}

export interface SettingsPreferencesScreenData {
  title?: string;
  subtitle?: string;
  settingsNavTitle?: string;
  settingsSections?: readonly SettingsPreferencesNavSection[];
  activeSettingsSection?: string;
  models?: readonly SettingsPreferencesModelOption[];
  selectedModelId?: string;
  languages?: readonly SettingsPreferencesLanguageOption[];
  selectedLanguageId?: string;
  themeMode?: SettingsPreferencesThemeMode;
  tools?: readonly SettingsPreferencesToolItem[];
  customInstructions?: string;
  instructionsMaxLength?: number;
  instructionsUpdatedAt?: string;
  memories?: readonly SettingsPreferencesMemoryItem[];
}

export interface SettingsPreferencesScreenLabels extends DataStateLabels {
  defaultTitle: string;
  settingsNavLabel: string;
  settingsNavHeading: string;
  modelSectionTitle: string;
  modelSectionDescription: string;
  modelGroupLabel: string;
  autoRouteBadge: string;
  modelActiveBadge: string;
  appearanceSectionTitle: string;
  appearanceSectionDescription: string;
  languageLabel: string;
  themeGroupLabel: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
  toolsSectionTitle: string;
  toolsSectionDescription: string;
  toolsEnabledSummary: (enabled: string, total: string) => string;
  toolEnabledLabel: string;
  toolDisabledLabel: string;
  instructionsSectionTitle: string;
  instructionsSectionDescription: string;
  instructionsPlaceholder: string;
  instructionsAriaLabel: string;
  instructionsCount: (current: string, max: string) => string;
  saveInstructionsAction: string;
  resetInstructionsAction: string;
  instructionsSavedHint: string;
  memoriesSectionTitle: string;
  memoriesSectionDescription: string;
  memoriesCount: (count: string) => string;
  clearMemoriesAction: string;
  deleteMemoryLabel: (content: string) => string;
  memorySourceLinkLabel: string;
  memoriesEmptyTitle: string;
  memoriesEmptyDescription: string;
}

export interface SettingsPreferencesScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeSettingsSection?: string;
  defaultActiveSettingsSection?: string;
  onSelectSettingsSection?: (sectionId: string) => void;
  selectedModelId?: string;
  defaultSelectedModelId?: string;
  onSelectModel?: (modelId: string) => void;
  selectedLanguageId?: string;
  defaultSelectedLanguageId?: string;
  onSelectLanguage?: (languageId: string) => void;
  themeMode?: SettingsPreferencesThemeMode;
  defaultThemeMode?: SettingsPreferencesThemeMode;
  onChangeThemeMode?: (mode: SettingsPreferencesThemeMode) => void;
  onToggleTool?: (toolId: string, enabled: boolean) => void;
  customInstructions?: string;
  defaultCustomInstructions?: string;
  onCustomInstructionsChange?: (instructions: string) => void;
  onSaveInstructions?: (instructions: string) => void;
  onDeleteMemory?: (memoryId: string) => void;
  onClearMemories?: () => void;
  formatValue?: (value: number) => string;
  labels?: Partial<SettingsPreferencesScreenLabels>;
}

export type SettingsPreferencesScreenProps<TSource = SettingsPreferencesScreenData> =
  SettingsPreferencesScreenBaseProps & DataSourceProps<SettingsPreferencesScreenData, TSource>;
