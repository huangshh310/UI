import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type AiCockpitMode = "chat" | "voice" | "research";

export type AiCockpitVariant = "default" | "elevated" | "studio";

export interface AiCockpitReasoningStep {
  id: string;
  title: string;
  detail?: string;
  duration?: string;
  tag?: string;
}

export interface AiAgentCockpitData {
  tokens: number;
  reasoningSteps?: AiCockpitReasoningStep[];
  reasoningDuration?: string;
  reasoningTokens?: string;
  quickPrompts?: readonly string[];
  lastPrompt?: string;
  voiceTranscript?: string;
  voiceLocale?: string;
  voiceMeta?: string;
}

export interface AiAgentCockpitLabels extends DataStateLabels {
  defaultTitle: string;
  modeGroup: string;
  modeChat: string;
  modeVoice: string;
  modeResearch: string;
  badgeChat: string;
  badgeVoice: string;
  badgeResearch: string;
  tokensPrefix: string;
  tokensUnit: string;
  voiceChannelTitle: string;
  voiceOnline: string;
  voiceStandby: string;
  quickPromptsLabel: string;
  promptInputLabel: string;
  promptPlaceholder: string;
  runAction: string;
  runActionLabel: string;
  lastPromptPrefix: string;
  refresh: string;
}

export interface AiAgentCockpitBlockBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  mode?: AiCockpitMode;
  defaultMode?: AiCockpitMode;
  onModeChange?: (mode: AiCockpitMode) => void;
  voiceActive?: boolean;
  defaultVoiceActive?: boolean;
  onVoiceActiveChange?: (active: boolean) => void;
  draft?: string;
  defaultDraft?: string;
  onDraftChange?: (draft: string) => void;
  variant?: AiCockpitVariant;
  title?: ReactNode;
  subtitle?: ReactNode;
  compact?: boolean;
  placeholder?: string;
  formatValue?: (tokens: number) => string;
  labels?: Partial<AiAgentCockpitLabels>;
  onRunPrompt?: (prompt: string, mode: AiCockpitMode) => void;
  onRefresh?: () => void;
}

export type AiAgentCockpitBlockProps<TSource = AiAgentCockpitData> = AiAgentCockpitBlockBaseProps &
  DataSourceProps<AiAgentCockpitData, TSource>;
