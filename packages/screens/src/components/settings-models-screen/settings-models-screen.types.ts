import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export type SettingsModelsCapability = "chat" | "image" | "vision" | "embedding" | "audio";

export type SettingsModelsKeyStatus = "active" | "revoked";

export interface SettingsModelsNavSection {
  id: string;
  label: string;
  group?: string;
  badge?: string;
  description?: string;
}

export interface SettingsModelsDefaults {
  chatModelId: string;
  imageModelId: string;
}

export interface SettingsModelsRegionGroup {
  id: string;
  name: string;
  complianceTag?: string;
  description?: string;
}

export interface SettingsModelsCatalogItem {
  id: string;
  name: string;
  provider: string;
  regionId: string;
  capability: SettingsModelsCapability;
  contextWindow?: string;
  description?: string;
  latencyHint?: string;
  enabled: boolean;
  badge?: string;
}

export interface SettingsModelsEndpointItem {
  id: string;
  name: string;
  baseUrl: string;
  modelId: string;
  regionLabel?: string;
  statusLabel?: string;
  updatedAt?: string;
}

export interface SettingsModelsAddEndpointPayload {
  name: string;
  baseUrl: string;
  modelId: string;
  regionLabel?: string;
}

export interface SettingsModelsApiKeyItem {
  id: string;
  name: string;
  provider: string;
  maskedKey: string;
  createdAt?: string;
  lastUsedAt?: string;
  status?: SettingsModelsKeyStatus;
}

export interface SettingsModelsAddApiKeyPayload {
  name: string;
  provider: string;
  secret: string;
}

export interface SettingsModelsScreenData {
  title?: string;
  subtitle?: string;
  settingsNavTitle?: string;
  settingsSections?: readonly SettingsModelsNavSection[];
  activeSettingsSection?: string;
  defaults?: SettingsModelsDefaults;
  regions?: readonly SettingsModelsRegionGroup[];
  models?: readonly SettingsModelsCatalogItem[];
  endpoints?: readonly SettingsModelsEndpointItem[];
  apiKeys?: readonly SettingsModelsApiKeyItem[];
}

export interface SettingsModelsScreenLabels extends DataStateLabels {
  defaultTitle: string;
  settingsNavLabel: string;
  settingsNavHeading: string;
  defaultsSectionTitle: string;
  defaultsSectionDescription: string;
  defaultChatModelLabel: string;
  defaultImageModelLabel: string;
  catalogSectionTitle: string;
  catalogSectionDescription: string;
  regionFilterLabel: string;
  regionFilterAll: string;
  regionEnabledSummary: (enabled: string, total: string) => string;
  modelToggleAriaLabel: (name: string) => string;
  modelEnabledLabel: string;
  modelDisabledLabel: string;
  capabilityChat: string;
  capabilityImage: string;
  capabilityVision: string;
  capabilityEmbedding: string;
  capabilityAudio: string;
  fallbackRegionName: string;
  endpointsSectionTitle: string;
  endpointsSectionDescription: string;
  addEndpointAction: string;
  endpointNameLabel: string;
  endpointNamePlaceholder: string;
  endpointBaseUrlLabel: string;
  endpointBaseUrlPlaceholder: string;
  endpointModelIdLabel: string;
  endpointModelIdPlaceholder: string;
  endpointRegionLabel: string;
  endpointRegionPlaceholder: string;
  endpointInvalidUrlError: string;
  endpointSubmitAction: string;
  removeEndpointAction: string;
  removeEndpointAriaLabel: (name: string) => string;
  endpointsEmpty: string;
  apiKeysSectionTitle: string;
  apiKeysSectionDescription: string;
  addApiKeyAction: string;
  apiKeyNameLabel: string;
  apiKeyNamePlaceholder: string;
  apiKeyProviderLabel: string;
  apiKeyProviderPlaceholder: string;
  apiKeySecretLabel: string;
  apiKeySecretPlaceholder: string;
  apiKeySubmitAction: string;
  revokeApiKeyAction: string;
  revokeApiKeyAriaLabel: (name: string) => string;
  apiKeyStatusActive: string;
  apiKeyStatusRevoked: string;
  apiKeyLastUsedPrefix: (time: string) => string;
  apiKeysEmpty: string;
  cancelAction: string;
}

export interface SettingsModelsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeSettingsSection?: string;
  defaultActiveSettingsSection?: string;
  onSelectSettingsSection?: (sectionId: string) => void;
  defaults?: SettingsModelsDefaults;
  defaultDefaults?: SettingsModelsDefaults;
  onChangeDefaults?: (defaults: SettingsModelsDefaults) => void;
  onToggleModel?: (modelId: string, enabled: boolean) => void;
  onAddEndpoint?: (payload: SettingsModelsAddEndpointPayload) => void;
  onRemoveEndpoint?: (endpointId: string) => void;
  onAddApiKey?: (payload: SettingsModelsAddApiKeyPayload) => void;
  onRevokeApiKey?: (keyId: string) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<SettingsModelsScreenLabels>;
}

export type SettingsModelsScreenProps<TSource = SettingsModelsScreenData> =
  SettingsModelsScreenBaseProps & DataSourceProps<SettingsModelsScreenData, TSource>;
