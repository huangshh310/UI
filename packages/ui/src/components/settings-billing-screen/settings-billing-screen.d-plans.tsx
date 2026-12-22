"use client";

import { Check, Layers } from "lucide-react";
import { formatSettingsBillingCurrency } from "./settings-billing-screen.a-model.js";
import type {
  SettingsBillingCycle,
  SettingsBillingPlanOption,
  SettingsBillingScreenLabels,
} from "./settings-billing-screen.types.js";
import {
  settingsBillingBadgeVariants,
  settingsBillingCardClass,
  settingsBillingCycleBtnVariants,
  settingsBillingPlanCardVariants,
  settingsBillingPrimaryBtnClass,
  settingsBillingSecondaryBtnClass,
} from "./settings-billing-screen.variants.js";

const BillingCycleToggle = ({
  billingCycle,
  yearlySavingsBadge,
  labels,
  onChangeCycle,
}: {
  billingCycle: SettingsBillingCycle;
  yearlySavingsBadge?: string;
  labels: SettingsBillingScreenLabels;
  onChangeCycle: (cycle: SettingsBillingCycle) => void;
}) => (
  <fieldset
    data-slot="settings-billing-cycle-toggle"
    className="m-0 inline-flex shrink-0 items-center gap-1 rounded-xl border border-border bg-muted p-1"
  >
    <legend className="sr-only">{labels.billingCycleGroupLabel}</legend>
    <button
      type="button"
      aria-pressed={billingCycle === "monthly"}
      onClick={() => onChangeCycle("monthly")}
      className={settingsBillingCycleBtnVariants({ active: billingCycle === "monthly" })}
    >
      {labels.monthlyCycleLabel}
    </button>
    <button
      type="button"
      aria-pressed={billingCycle === "yearly"}
      onClick={() => onChangeCycle("yearly")}
      className={settingsBillingCycleBtnVariants({ active: billingCycle === "yearly" })}
    >
      <span>{labels.yearlyCycleLabel}</span>
      {yearlySavingsBadge && (
        <span className={settingsBillingBadgeVariants({ tone: "success" })}>
          {yearlySavingsBadge}
        </span>
      )}
    </button>
  </fieldset>
);

const BillingPlanBadge = ({
  selected,
  badge,
  currentLabel,
}: {
  selected: boolean;
  badge?: string;
  currentLabel: string;
}) => {
  if (selected) {
    return (
      <span className={settingsBillingBadgeVariants({ tone: "success" })}>{currentLabel}</span>
    );
  }
  if (!badge) return null;
  return <span className={settingsBillingBadgeVariants({ tone: "muted" })}>{badge}</span>;
};

const BillingPlanFeatures = ({ features }: { features?: readonly string[] }) => {
  if (!features?.length) return null;
  return (
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0 pt-2 text-xs text-muted-foreground">
      {features.map((feature) => (
        <li key={feature} className="flex items-start gap-1.5">
          <Check className="mt-0.5 size-3.5 shrink-0 text-info" aria-hidden="true" />
          <span>{feature}</span>
        </li>
      ))}
    </ul>
  );
};

const BillingPlanPriceHeader = ({
  plan,
  billingCycle,
  selected,
  labels,
  formatValue,
}: {
  plan: SettingsBillingPlanOption;
  billingCycle: SettingsBillingCycle;
  selected: boolean;
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const isYearly = billingCycle === "yearly";
  const priceText = formatSettingsBillingCurrency(
    isYearly ? plan.yearlyPrice : plan.monthlyPrice,
    plan.currencySymbol,
    formatValue,
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="m-0 text-sm font-semibold text-foreground">{plan.name}</h3>
        <BillingPlanBadge
          selected={selected}
          badge={plan.badge}
          currentLabel={labels.currentPlanBadge}
        />
      </div>
      {plan.description && <p className="m-0 text-xs text-muted-foreground">{plan.description}</p>}
      <div className="flex items-baseline gap-1 pt-1">
        <span className="font-mono text-xl font-semibold text-foreground">{priceText}</span>
        <span className="text-xs text-muted-foreground">
          {isYearly ? labels.perYearSuffix : labels.perMonthSuffix}
        </span>
      </div>
      <BillingPlanFeatures features={plan.features} />
    </div>
  );
};

const BillingPlanCard = ({
  plan,
  billingCycle,
  selected,
  labels,
  formatValue,
  onSelect,
}: {
  plan: SettingsBillingPlanOption;
  billingCycle: SettingsBillingCycle;
  selected: boolean;
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}) => {
  const actionLabel = selected ? labels.selectedPlanAction : labels.selectPlanAction;

  return (
    <article
      data-slot="settings-billing-plan-card"
      data-plan-id={plan.id}
      className={settingsBillingPlanCardVariants({ selected })}
    >
      <BillingPlanPriceHeader
        plan={plan}
        billingCycle={billingCycle}
        selected={selected}
        labels={labels}
        formatValue={formatValue}
      />
      <button
        type="button"
        disabled={selected}
        aria-label={`${plan.name} - ${actionLabel}`}
        onClick={onSelect}
        className={selected ? settingsBillingSecondaryBtnClass : settingsBillingPrimaryBtnClass}
      >
        {actionLabel}
      </button>
    </article>
  );
};

export interface SettingsBillingPlansSectionProps {
  plans: readonly SettingsBillingPlanOption[];
  billingCycle: SettingsBillingCycle;
  yearlySavingsBadge?: string;
  selectedPlanId: string;
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
  onChangeCycle: (cycle: SettingsBillingCycle) => void;
  onSelectPlan: (planId: string) => void;
}

export const SettingsBillingPlansSection = ({
  plans,
  billingCycle,
  yearlySavingsBadge,
  selectedPlanId,
  labels,
  formatValue,
  onChangeCycle,
  onSelectPlan,
}: SettingsBillingPlansSectionProps) => {
  if (plans.length === 0) return null;

  return (
    <section data-slot="settings-billing-plans-section" className={settingsBillingCardClass}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
            <Layers className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="m-0 text-sm font-semibold text-foreground">
              {labels.plansSectionTitle}
            </h2>
            <p className="m-0 text-xs text-muted-foreground">{labels.plansSectionDescription}</p>
          </div>
        </div>
        <BillingCycleToggle
          billingCycle={billingCycle}
          yearlySavingsBadge={yearlySavingsBadge}
          labels={labels}
          onChangeCycle={onChangeCycle}
        />
      </div>
      <div className="grid grid-cols-1 gap-3 @[680px]:grid-cols-3">
        {plans.map((plan) => (
          <BillingPlanCard
            key={plan.id}
            plan={plan}
            billingCycle={billingCycle}
            selected={plan.id === selectedPlanId}
            labels={labels}
            formatValue={formatValue}
            onSelect={() => onSelectPlan(plan.id)}
          />
        ))}
      </div>
    </section>
  );
};
