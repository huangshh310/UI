import { ChevronUp } from "lucide-react";
import { useId, useState } from "react";
import { PricingPriceBlock } from "./pricing-plans.c-price.js";
import { PricingCardDetails } from "./pricing-plans.d-details.js";
import type {
  PricingBillingCycle,
  PricingLimitItem,
  PricingPlanItem,
  PricingPlansLabels,
  PricingPlansStyleVariant,
} from "./pricing-plans.types.js";
import { pricingCardClass, pricingCtaClass } from "./pricing-plans.variants.js";

function PlanLimitsList({ limits }: { limits: readonly PricingLimitItem[] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
      {limits.map((limit) => (
        <li
          key={limit.label}
          className="flex items-center justify-between gap-2 text-xs leading-4.5"
        >
          <span
            title={limit.label}
            className="inline-flex min-w-0 items-center gap-2 text-muted-foreground"
          >
            {limit.icon ? (
              <span
                aria-hidden="true"
                className="inline-flex size-3.5 shrink-0 items-center justify-center [&>svg]:size-3.5"
              >
                {limit.icon}
              </span>
            ) : null}
            <span className="truncate">{limit.label}</span>
          </span>
          <span className="shrink-0 font-medium text-foreground tabular-nums">{limit.value}</span>
        </li>
      ))}
    </ul>
  );
}

function PlanDetailsToggle({
  detailsId,
  expanded,
  labels,
  onToggle,
}: {
  detailsId: string;
  expanded: boolean;
  labels: PricingPlansLabels;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-expanded={expanded}
      aria-controls={detailsId}
      onClick={onToggle}
      className="mt-3.5 inline-flex w-full cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-transparent py-1 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none [@media(pointer:coarse)]:py-2"
    >
      <span>{expanded ? labels.hideDetailsLabel : labels.showDetailsLabel}</span>
      <ChevronUp
        aria-hidden="true"
        strokeWidth={1.7}
        className={`size-3.5 transition-transform duration-300 ease-(--ui-ease-standard) motion-reduce:transition-none ${
          expanded ? "rotate-0" : "rotate-180"
        }`}
      />
    </button>
  );
}

export interface PricingPlanCardProps {
  plan: PricingPlanItem;
  billing: PricingBillingCycle;
  currency: string;
  variant: PricingPlansStyleVariant;
  defaultExpanded: boolean;
  labels: PricingPlansLabels;
  onSelectPlan?: (plan: PricingPlanItem, billing: PricingBillingCycle) => void;
}

function PlanCardHeader({ name, badge }: { name: string; badge?: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h3 title={name} className="m-0 truncate text-[13px] leading-5 font-medium text-foreground">
        {name}
      </h3>
      {badge ? (
        <span
          title={badge}
          className="inline-flex h-5 max-w-[45%] shrink-0 items-center truncate rounded bg-info-soft px-1.5 text-[11px] leading-4 font-medium text-info"
        >
          {badge}
        </span>
      ) : null}
    </div>
  );
}

function PlanCardCtaAndLimits({
  variant,
  featured,
  ctaText,
  limits,
  onSelect,
}: {
  variant: PricingPlansStyleVariant;
  featured: boolean;
  ctaText: string;
  limits: readonly PricingLimitItem[];
  onSelect: () => void;
}) {
  const cta = (
    <button
      type="button"
      data-primary={featured || variant === "classic" ? "true" : undefined}
      title={ctaText}
      onClick={onSelect}
      className={pricingCtaClass(variant, featured)}
    >
      <span className="truncate">{ctaText}</span>
    </button>
  );
  if (variant === "classic") {
    return (
      <>
        <hr className="my-3.5 border-0 border-t border-border" />
        <PlanLimitsList limits={limits} />
        <div className="mt-4">{cta}</div>
      </>
    );
  }
  return (
    <>
      <div className="mt-4">{cta}</div>
      <div className="mt-4 pt-4 shadow-[inset_0_0.5px_0_0_var(--ui-border)]">
        <PlanLimitsList limits={limits} />
      </div>
    </>
  );
}

export function PricingPlanCard(props: PricingPlanCardProps) {
  const { plan, billing, currency, variant, defaultExpanded, labels, onSelectPlan } = props;
  const detailsId = useId();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const featured = Boolean(plan.badge);
  const activePrice = billing === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;

  const handleSelect = () => {
    plan.onSelect?.(billing);
    onSelectPlan?.(plan, billing);
  };

  return (
    <article data-pp-card={plan.id} className={pricingCardClass(variant, featured)}>
      <PlanCardHeader name={plan.name} badge={plan.badge} />
      <PricingPriceBlock
        price={activePrice}
        billing={billing}
        currency={currency}
        variant={variant}
        labels={labels}
      />
      <PlanCardCtaAndLimits
        variant={variant}
        featured={featured}
        ctaText={plan.ctaLabel ?? labels.defaultCtaLabel}
        limits={plan.limits}
        onSelect={handleSelect}
      />
      <PlanDetailsToggle
        detailsId={detailsId}
        expanded={expanded}
        labels={labels}
        onToggle={() => setExpanded((prev) => !prev)}
      />
      <PricingCardDetails
        detailsId={detailsId}
        expanded={expanded}
        integrations={plan.integrations}
        features={plan.features}
        variant={variant}
        labels={labels}
      />
    </article>
  );
}
