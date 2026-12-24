import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import type {
  PricingBillingCycle,
  PricingPlansLabels,
  PricingPlansStyleVariant,
} from "./pricing-plans.types.js";
import {
  pricingBillingTrackClass,
  pricingSubtitleClass,
  pricingTitleClass,
} from "./pricing-plans.variants.js";

export interface PricingHeaderProps {
  title: string;
  subtitle?: string;
  billing: PricingBillingCycle;
  discountPercent: number;
  variant: PricingPlansStyleVariant;
  labels: PricingPlansLabels;
  onBillingChange: (next: PricingBillingCycle) => void;
}

const BILLING_CYCLES: readonly PricingBillingCycle[] = ["monthly", "yearly"];

function BillingOption({
  cycle,
  active,
  groupId,
  discountPercent,
  variant,
  labels,
  transition,
  onSelect,
}: {
  cycle: PricingBillingCycle;
  active: boolean;
  groupId: string;
  discountPercent: number;
  variant: PricingPlansStyleVariant;
  labels: PricingPlansLabels;
  transition: { duration: number; ease?: readonly [number, number, number, number] };
  onSelect: () => void;
}) {
  const showDiscount = cycle === "yearly" && variant === "clean" && discountPercent > 0;
  return (
    <label
      className={`relative z-10 inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none [@media(pointer:coarse)]:h-9 ${
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      <input
        type="radio"
        name={`pp-billing-${groupId}`}
        value={cycle}
        checked={active}
        onChange={onSelect}
        className="peer sr-only"
      />
      {active ? (
        <motion.span
          layoutId={`pp-billing-thumb-${groupId}`}
          transition={transition}
          className="pointer-events-none absolute inset-0 -z-10 rounded-[6px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)] peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-offset-1 peer-focus-visible:outline-ring"
        />
      ) : null}
      <span>{cycle === "monthly" ? labels.monthlyLabel : labels.yearlyLabel}</span>
      {showDiscount ? (
        <span className="inline-flex h-4 items-center rounded bg-info-soft px-1 text-[10px] leading-none font-medium text-info tabular-nums">
          −{discountPercent}%
        </span>
      ) : null}
    </label>
  );
}

export function PricingHeader({
  title,
  subtitle,
  billing,
  discountPercent,
  variant,
  labels,
  onBillingChange,
}: PricingHeaderProps) {
  const groupId = useId();
  const reducedMotion = useReducedMotion();
  const transition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.36, ease: [0.32, 0.72, 0.24, 1] as const };

  return (
    <header className="mb-6 flex w-full flex-col items-center">
      <h2 className={pricingTitleClass(variant)}>{title}</h2>
      {subtitle ? <p className={pricingSubtitleClass(variant)}>{subtitle}</p> : null}

      <fieldset aria-label={labels.billingGroupLabel} className={pricingBillingTrackClass(variant)}>
        {BILLING_CYCLES.map((cycle) => (
          <BillingOption
            key={cycle}
            cycle={cycle}
            active={billing === cycle}
            groupId={groupId}
            discountPercent={discountPercent}
            variant={variant}
            labels={labels}
            transition={transition}
            onSelect={() => onBillingChange(cycle)}
          />
        ))}
      </fieldset>
    </header>
  );
}
