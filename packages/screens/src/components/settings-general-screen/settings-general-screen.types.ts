import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export interface SettingsGeneralNavSection {
  id: string;
  label: string;
  group?: string;
  badge?: string;
  description?: string;
}

export interface SettingsGeneralWorkspaceProfile {
  monogram: string;
  name: string;
  slug: string;
  urlPrefix?: string;
  description?: string;
}

export interface SettingsGeneralAssistantContext {
  summary: string;
  guidelines?: string;
  maxLength?: number;
  updatedAt?: string;
}

export interface SettingsGeneralDangerZone {
  description?: string;
  consequences?: readonly string[];
  confirmTargetName?: string;
}

export interface SettingsGeneralWorkspacePayload {
  monogram: string;
  name: string;
  slug: string;
}

export interface SettingsGeneralContextPayload {
  summary: string;
}

export interface SettingsGeneralScreenData {
  title?: string;
  subtitle?: string;
  settingsNavTitle?: string;
  settingsSections?: readonly SettingsGeneralNavSection[];
  activeSettingsSection?: string;
  workspace?: SettingsGeneralWorkspaceProfile;
  assistantContext?: SettingsGeneralAssistantContext;
  dangerZone?: SettingsGeneralDangerZone;
}

export interface SettingsGeneralScreenLabels extends DataStateLabels {
  defaultTitle: string;
  settingsNavLabel: string;
  settingsNavHeading: string;
  workspaceSectionTitle: string;
  workspaceSectionDescription: string;
  workspaceFieldsetLegend: string;
  monogramFieldLabel: string;
  monogramFieldHint: string;
  monogramPlaceholder: string;
  workspaceNameFieldLabel: string;
  workspaceNameFieldHint: string;
  workspaceNamePlaceholder: string;
  workspaceSlugFieldLabel: string;
  workspaceSlugFieldHint: string;
  workspaceSlugPlaceholder: string;
  workspaceUrlPreviewLabel: string;
  workspaceNameRequiredError: string;
  workspaceSlugInvalidError: string;
  saveWorkspaceAction: string;
  workspaceSavedHint: string;
  contextSectionTitle: string;
  contextSectionDescription: string;
  contextFieldLabel: string;
  contextFieldPlaceholder: string;
  contextUpdatedPrefix: (time: string) => string;
  contextCharCount: (current: string, max: string) => string;
  saveContextAction: string;
  contextSavedHint: string;
  dangerSectionTitle: string;
  dangerSectionDescription: string;
  deleteWorkspaceTitle: string;
  deleteWorkspaceDescription: string;
  deleteConfirmInputLabel: string;
  deleteConfirmHint: (workspaceName: string) => string;
  deleteConfirmPlaceholder: (workspaceName: string) => string;
  deleteWorkspaceAction: string;
  deletedWorkspaceHint: string;
}

export interface SettingsGeneralScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeSettingsSection?: string;
  defaultActiveSettingsSection?: string;
  onSelectSettingsSection?: (sectionId: string) => void;
  onSaveWorkspace?: (payload: SettingsGeneralWorkspacePayload) => void;
  onSaveContext?: (payload: SettingsGeneralContextPayload) => void;
  onDeleteWorkspace?: (workspaceName: string) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<SettingsGeneralScreenLabels>;
}

export type SettingsGeneralScreenProps<TSource = SettingsGeneralScreenData> =
  SettingsGeneralScreenBaseProps & DataSourceProps<SettingsGeneralScreenData, TSource>;
