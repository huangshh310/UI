import type { ComponentProps, ReactNode } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export interface AssistantHomeTool {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  defaultEnabled?: boolean;
}

export interface AssistantHomeModel {
  id: string;
  name: string;
  badge?: string;
  description?: string;
}

export interface AssistantHomeApp {
  id: string;
  name: string;
  description?: string;
  icon?: ReactNode;
  connected?: boolean;
}

export interface AssistantHomeSuggestion {
  id: string;
  title: string;
  prompt: string;
  category?: string;
  description?: string;
  icon?: ReactNode;
}

export interface AssistantHomeSubmitPayload {
  prompt: string;
  modelId: string;
  enabledToolIds: readonly string[];
  enabledAppIds: readonly string[];
}

export interface AssistantHomeScreenData {
  greeting?: string;
  greetingEyebrow?: string;
  subtitle?: string;
  placeholder?: string;
  tools?: readonly AssistantHomeTool[];
  models?: readonly AssistantHomeModel[];
  apps?: readonly AssistantHomeApp[];
  suggestions?: readonly AssistantHomeSuggestion[];
}

export interface AssistantHomeScreenLabels extends DataStateLabels {
  promptInputLabel: string;
  promptPlaceholder: string;
  sendAction: string;
  toolsGroupLabel: string;
  modelSelectorLabel: string;
  modelListLabel: string;
  appsSectionTitle: string;
  appsGroupLabel: string;
  appsEnabledSummary: (enabled: string, total: string) => string;
  suggestionsSectionTitle: string;
  allCategories: string;
  categoryNavLabel: string;
  fillPromptHint: string;
}

export interface AssistantHomeScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  prompt?: string;
  defaultPrompt?: string;
  onPromptChange?: (value: string) => void;
  selectedModelId?: string;
  defaultSelectedModelId?: string;
  onModelChange?: (modelId: string) => void;
  enabledToolIds?: readonly string[];
  defaultEnabledToolIds?: readonly string[];
  onToggleTool?: (toolId: string, enabled: boolean) => void;
  enabledAppIds?: readonly string[];
  defaultEnabledAppIds?: readonly string[];
  onToggleApp?: (appId: string, enabled: boolean) => void;
  onSelectSuggestion?: (suggestion: AssistantHomeSuggestion) => void;
  onSendPrompt?: (payload: AssistantHomeSubmitPayload) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AssistantHomeScreenLabels>;
}

export type AssistantHomeScreenProps<TSource = AssistantHomeScreenData> =
  AssistantHomeScreenBaseProps & DataSourceProps<AssistantHomeScreenData, TSource>;
