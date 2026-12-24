import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { type ComponentProps, useMemo, useState } from "react";
import { computeMaxYearlyDiscount, DEFAULT_PRICING_LABELS } from "./pricing-plans.a-model.js";
import { PricingHeader } from "./pricing-plans.b-header.js";
import { PricingPlanCard } from "./pricing-plans.c-card.js";
import type {
  PricingBillingCycle,
  PricingPlanItem,
  PricingPlansData,
  PricingPlansLabels,
  PricingPlansProps,
  PricingPlansStyleVariant,
} from "./pricing-plans.types.js";
import { pricingGridClass, pricingRootClass } from "./pricing-plans.variants.js";

const EMPTY_PLANS: readonly PricingPlanItem[] = [];

const pickSectionAttrs = (
  props: PricingPlansProps<unknown>,
): Omit<ComponentProps<"section">, "title"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    variant: _v,
    title: _t,
    subtitle: _su,
    currency: _c,
    plans: _pl,
    defaultBilling: _db,
    billing: _bi,
    defaultExpanded: _de,
    labels: _lb,
    onBillingChange: _obc,
    onSelectPlan: _osp,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

const pickText = (direct: string | undefined, fallback: string | undefined, def: string) =>
  direct ?? fallback ?? def;

function PricingCardsGrid({
  plans,
  billing,
  currency,
  variant,
  defaultExpanded,
  labels,
  onSelectPlan,
}: {
  plans: readonly PricingPlanItem[];
  billing: PricingBillingCycle;
  currency: string;
  variant: PricingPlansStyleVariant;
  defaultExpanded: boolean;
  labels: PricingPlansLabels;
  onSelectPlan?: (plan: PricingPlanItem, billing: PricingBillingCycle) => void;
}) {
  return (
    <div className={pricingGridClass(plans.length)}>
      {plans.map((plan) => (
        <PricingPlanCard
          key={plan.id}
          plan={plan}
          billing={billing}
          currency={currency}
          variant={variant}
          defaultExpanded={defaultExpanded}
          labels={labels}
          onSelectPlan={onSelectPlan}
        />
      ))}
    </div>
  );
}

const resolvePricingMeta = <TSource,>(
  props: PricingPlansProps<TSource>,
  adapted: PricingPlansData | undefined,
) => ({
  variant: props.variant ?? "clean",
  defaultExpanded: props.defaultExpanded ?? true,
  title: pickText(props.title, adapted?.title, "选择适合的方案"),
  subtitle: props.subtitle ?? adapted?.subtitle,
  currency: pickText(props.currency, adapted?.currency, "$"),
});

function usePricingPlansState<TSource>(props: PricingPlansProps<TSource>) {
  const adapted = useAdaptedData<PricingPlansData, TSource>(props);
  const [innerBilling, setInnerBilling] = useState<PricingBillingCycle>(
    props.defaultBilling ?? "yearly",
  );
  const billing = props.billing ?? innerBilling;
  const plans = props.plans ?? adapted?.plans ?? EMPTY_PLANS;
  const meta = resolvePricingMeta(props, adapted);
  const labels = useMemo(() => ({ ...DEFAULT_PRICING_LABELS, ...props.labels }), [props.labels]);
  const discountPercent = useMemo(() => computeMaxYearlyDiscount(plans), [plans]);

  const handleBillingChange = (next: PricingBillingCycle) => {
    setInnerBilling(next);
    props.onBillingChange?.(next);
  };

  return { ...meta, billing, plans, labels, discountPercent, handleBillingChange };
}

export function PricingPlans<TSource = PricingPlansData>(props: PricingPlansProps<TSource>) {
  const s = usePricingPlansState(props);

  return (
    <section
      aria-label={s.labels.regionLabel}
      data-billing={s.billing}
      className={cn(pricingRootClass(s.variant), props.className)}
      {...pickSectionAttrs(props as PricingPlansProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, s.plans.length === 0)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
        skeletonRows={3}
        className="flex w-full flex-col items-center"
      >
        <PricingHeader
          title={s.title}
          subtitle={s.subtitle}
          billing={s.billing}
          discountPercent={s.discountPercent}
          variant={s.variant}
          labels={s.labels}
          onBillingChange={s.handleBillingChange}
        />
        <PricingCardsGrid
          plans={s.plans}
          billing={s.billing}
          currency={s.currency}
          variant={s.variant}
          defaultExpanded={s.defaultExpanded}
          labels={s.labels}
          onSelectPlan={props.onSelectPlan}
        />
      </DataState>
    </section>
  );
}
