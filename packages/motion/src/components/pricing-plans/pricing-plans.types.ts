import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type PricingPlansStyleVariant = "clean" | "classic";
export type PricingBillingCycle = "monthly" | "yearly";

export interface PricingLimitItem {
  label: string;
  value: string;
  icon?: ReactNode;
}

export interface PricingIntegrationIcon {
  name: string;
  icon: ReactNode;
  accent?: string;
  filled?: boolean;
}

export interface PricingIntegrationsMeta {
  heading?: string;
  cadence: string;
  syncLabel?: string;
  selectionNote: string;
  items: readonly PricingIntegrationIcon[];
}

export interface PricingFeatureItem {
  label: string;
  included: boolean;
}

export interface PricingPlanItem {
  id: string;
  name: string;
  badge?: string;
  monthlyPrice: number | "custom";
  yearlyPrice: number | "custom";
  ctaLabel?: string;
  limits: readonly PricingLimitItem[];
  integrations?: PricingIntegrationsMeta;
  features: readonly PricingFeatureItem[];
  onSelect?: (billing: PricingBillingCycle) => void;
}

export interface PricingPlansData {
  title?: string;
  subtitle?: string;
  currency?: string;
  plans: readonly PricingPlanItem[];
}

export interface PricingPlansLabels extends DataStateLabels {
  regionLabel: string;
  billingGroupLabel: string;
  monthlyLabel: string;
  yearlyLabel: string;
  perMonthSuffix: string;
  billedYearlyNote: string;
  billedMonthlyNote: string;
  customPriceLabel: string;
  defaultCtaLabel: string;
  showDetailsLabel: string;
  hideDetailsLabel: string;
  integrationsHeading: string;
  nativeSyncLabel: string;
  featureExcludedSr: string;
}

export interface PricingPlansBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  variant?: PricingPlansStyleVariant;
  title?: string;
  subtitle?: string;
  currency?: string;
  plans?: readonly PricingPlanItem[];
  defaultBilling?: PricingBillingCycle;
  billing?: PricingBillingCycle;
  defaultExpanded?: boolean;
  labels?: Partial<PricingPlansLabels>;
  onBillingChange?: (billing: PricingBillingCycle) => void;
  onSelectPlan?: (plan: PricingPlanItem, billing: PricingBillingCycle) => void;
}

export type PricingPlansProps<TSource = PricingPlansData> = PricingPlansBaseProps &
  DataSourceProps<PricingPlansData, TSource>;
