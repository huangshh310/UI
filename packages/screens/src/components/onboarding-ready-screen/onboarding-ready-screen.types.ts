import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export type OnboardingReadySectionId = "sources" | "brand" | "tone" | "handoff";

export type OnboardingReadyCheckStatus = "passed" | "warning" | "failed";

export interface OnboardingReadyStep {
  id: string;
  label: string;
  status?: "completed" | "current" | "upcoming";
}

export interface OnboardingReadySourceItem {
  id: string;
  name: string;
  kind?: string;
  itemCount?: number;
  status?: "ready" | "syncing" | "attention";
}

export interface OnboardingReadyBrandSummary {
  name: string;
  shortName: string;
  monogram?: string;
  domain?: string;
  tagline?: string;
}

export interface OnboardingReadyToneSummary {
  assistantName: string;
  toneLabel: string;
  lengthLabel: string;
  styleNote?: string;
}

export interface OnboardingReadyHandoffSummary {
  targetName: string;
  team?: string;
  sla?: string;
  fallbackChannel?: string;
  triggers?: readonly string[];
}

export interface OnboardingReadyCheckItem {
  id: string;
  label: string;
  detail?: string;
  status: OnboardingReadyCheckStatus;
  sectionId?: OnboardingReadySectionId;
}

export interface OnboardingReadyLaunchPayload {
  assistantName: string;
  brandName: string;
  sourceCount: number;
  passedChecks: number;
  totalChecks: number;
}

export interface OnboardingReadyScreenData {
  title?: string;
  subtitle?: string;
  stepNumber?: number;
  totalSteps?: number;
  steps?: readonly OnboardingReadyStep[];
  sources?: readonly OnboardingReadySourceItem[];
  brand?: OnboardingReadyBrandSummary;
  tone?: OnboardingReadyToneSummary;
  handoff?: OnboardingReadyHandoffSummary;
  checks?: readonly OnboardingReadyCheckItem[];
}

export interface OnboardingReadyScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  stepsNavLabel: string;
  stepProgress: (current: string, total: string) => string;
  readyStatusBadge: string;
  editAction: string;
  editSectionAriaLabel: (sectionTitle: string) => string;
  sourcesCardTitle: string;
  sourcesCardDescription: string;
  sourcesCountSummary: (count: string) => string;
  sourceItemsCount: (count: string) => string;
  sourceStatusReady: string;
  sourceStatusSyncing: string;
  sourceStatusAttention: string;
  sourcesEmptyHint: string;
  brandCardTitle: string;
  brandCardDescription: string;
  brandNameField: string;
  brandShortNameField: string;
  brandDomainField: string;
  brandEmptyHint: string;
  toneCardTitle: string;
  toneCardDescription: string;
  toneAssistantField: string;
  toneStyleField: string;
  toneLengthField: string;
  toneEmptyHint: string;
  handoffCardTitle: string;
  handoffCardDescription: string;
  handoffTargetField: string;
  handoffSlaField: string;
  handoffTriggersField: string;
  handoffEmptyHint: string;
  readinessBarTitle: string;
  readinessBarProgress: (passed: string, total: string) => string;
  readinessPassedBadge: string;
  readinessWarningBadge: string;
  readinessFailedBadge: string;
  readinessFixAction: string;
  backAction: string;
  launchAssistantAction: string;
  launchedAssistantHint: string;
}

export interface OnboardingReadyScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  launched?: boolean;
  defaultLaunched?: boolean;
  onEditSection?: (sectionId: OnboardingReadySectionId) => void;
  onLaunchAssistant?: (payload: OnboardingReadyLaunchPayload) => void;
  onBack?: () => void;
  formatValue?: (value: number) => string;
  labels?: Partial<OnboardingReadyScreenLabels>;
}

export type OnboardingReadyScreenProps<TSource = OnboardingReadyScreenData> =
  OnboardingReadyScreenBaseProps & DataSourceProps<OnboardingReadyScreenData, TSource>;
