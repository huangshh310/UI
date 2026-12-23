import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export type OnboardingToneStyle = "professional" | "friendly" | "concise" | "consultative";

export type OnboardingResponseLength = "short" | "balanced" | "detailed";

export interface OnboardingToneStep {
  id: string;
  label: string;
  status?: "completed" | "current" | "upcoming";
}

export interface OnboardingToneOption {
  id: OnboardingToneStyle;
  label: string;
  description: string;
  badge?: string;
}

export interface OnboardingLengthOption {
  id: OnboardingResponseLength;
  label: string;
  description: string;
  hint?: string;
}

export interface OnboardingHandoffTarget {
  id: string;
  name: string;
  role?: string;
  description?: string;
  sla?: string;
  monogram?: string;
}

export interface OnboardingToneConfig {
  assistantName: string;
  tone: OnboardingToneStyle;
  responseLength: OnboardingResponseLength;
  handoffTargetId: string;
}

export interface OnboardingToneMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  prompt?: string;
  timestamp?: string;
  handoffSuggested?: boolean;
}

export type OnboardingToneReplyMatrix = Partial<
  Record<OnboardingToneStyle, Partial<Record<OnboardingResponseLength, string>>>
>;

export interface OnboardingToneScreenData {
  title?: string;
  subtitle?: string;
  stepNumber?: number;
  totalSteps?: number;
  steps?: readonly OnboardingToneStep[];
  config?: Partial<OnboardingToneConfig>;
  toneOptions?: readonly OnboardingToneOption[];
  lengthOptions?: readonly OnboardingLengthOption[];
  handoffTargets?: readonly OnboardingHandoffTarget[];
  samplePrompts?: readonly string[];
  initialMessages?: readonly OnboardingToneMessage[];
  previewReplies?: OnboardingToneReplyMatrix;
}

export interface OnboardingToneScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  stepsNavLabel: string;
  stepProgress: (current: string, total: string) => string;
  assistantNameLabel: string;
  assistantNameHint: string;
  assistantNamePlaceholder: string;
  assistantNameRequiredError: string;
  toneSectionLabel: string;
  toneSectionHint: string;
  lengthSectionLabel: string;
  lengthSectionHint: string;
  handoffSectionLabel: string;
  handoffSectionHint: string;
  handoffEmptyHint: string;
  backAction: string;
  continueAction: string;
  previewHeading: string;
  previewSubtitle: string;
  previewLiveBadge: string;
  resetPreviewAction: string;
  samplePromptsLabel: string;
  testInputLabel: string;
  testInputPlaceholder: string;
  sendTestAction: string;
  handoffNoticePrefix: (targetName: string) => string;
  toneProfessionalLabel: string;
  toneProfessionalDesc: string;
  toneFriendlyLabel: string;
  toneFriendlyDesc: string;
  toneConciseLabel: string;
  toneConciseDesc: string;
  toneConsultativeLabel: string;
  toneConsultativeDesc: string;
  lengthShortLabel: string;
  lengthShortDesc: string;
  lengthBalancedLabel: string;
  lengthBalancedDesc: string;
  lengthDetailedLabel: string;
  lengthDetailedDesc: string;
}

export interface OnboardingToneScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  config?: OnboardingToneConfig;
  defaultConfig?: Partial<OnboardingToneConfig>;
  onChangeConfig?: (config: OnboardingToneConfig) => void;
  onContinue?: (config: OnboardingToneConfig) => void;
  onBack?: () => void;
  onSendTestPrompt?: (prompt: string, config: OnboardingToneConfig) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<OnboardingToneScreenLabels>;
}

export type OnboardingToneScreenProps<TSource = OnboardingToneScreenData> =
  OnboardingToneScreenBaseProps & DataSourceProps<OnboardingToneScreenData, TSource>;
