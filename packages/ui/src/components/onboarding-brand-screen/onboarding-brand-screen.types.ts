import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export interface OnboardingBrandValue {
  companyName: string;
  aliases: string[];
  greeting?: string;
  assistantTitle?: string;
  monogram?: string;
}

export interface OnboardingBrandScreenData {
  stepBadge?: string;
  title?: string;
  subtitle?: string;
  sourceDomain?: string;
  companyName?: string;
  aliases?: readonly string[];
  recommendedAliases?: readonly string[];
  greeting?: string;
  assistantTitle?: string;
  monogram?: string;
  samplePrompt?: string;
}

export interface OnboardingBrandScreenLabels extends DataStateLabels {
  defaultStepBadge: string;
  defaultTitle: string;
  companyNameLabel: string;
  companyNamePlaceholder: string;
  companyNameError: string;
  aliasesLabel: string;
  aliasesHint: string;
  aliasInputLabel: string;
  aliasInputPlaceholder: string;
  addAliasAction: string;
  aliasDuplicateError: string;
  recommendedHeading: string;
  recommendedFromDomain: (domain: string) => string;
  recommendedAllAdopted: string;
  adoptAliasLabel: (alias: string) => string;
  removeAliasLabel: (alias: string) => string;
  greetingLabel: string;
  greetingPlaceholder: string;
  backAction: string;
  continueAction: string;
  previewBadge: string;
  previewDefaultName: string;
  previewAssistantSuffix: string;
  previewAliasesHeading: string;
  previewAliasesEmpty: string;
  previewAliasCount: (count: string) => string;
  previewDefaultGreeting: (brandName: string) => string;
  previewSampleHeading: string;
  previewSampleFallback: (keyword: string) => string;
}

export interface OnboardingBrandScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  brand?: OnboardingBrandValue;
  defaultBrand?: Partial<OnboardingBrandValue>;
  onChangeBrand?: (value: OnboardingBrandValue) => void;
  onContinue?: (value: OnboardingBrandValue) => void;
  onBack?: () => void;
  formatValue?: (value: number) => string;
  labels?: Partial<OnboardingBrandScreenLabels>;
}

export type OnboardingBrandScreenProps<TSource = OnboardingBrandScreenData> =
  OnboardingBrandScreenBaseProps & DataSourceProps<OnboardingBrandScreenData, TSource>;
