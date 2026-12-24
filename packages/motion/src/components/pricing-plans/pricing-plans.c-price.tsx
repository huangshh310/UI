import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { formatPlanPrice } from "./pricing-plans.a-model.js";
import type {
  PricingBillingCycle,
  PricingPlansLabels,
  PricingPlansStyleVariant,
} from "./pricing-plans.types.js";

export interface PricingPriceBlockProps {
  price: number | "custom";
  billing: PricingBillingCycle;
  currency: string;
  variant: PricingPlansStyleVariant;
  labels: PricingPlansLabels;
}

const priceValueClass = (variant: PricingPlansStyleVariant) =>
  variant === "classic"
    ? "text-xl leading-7 font-semibold tracking-[-0.02em] text-foreground tabular-nums"
    : "text-2xl leading-8 font-medium tracking-[-0.02em] text-foreground tabular-nums";

function AnimatedPriceDigits({
  formatted,
  billing,
  variant,
}: {
  formatted: string;
  billing: PricingBillingCycle;
  variant: PricingPlansStyleVariant;
}) {
  const reducedMotion = useReducedMotion();

  return (
    <span className={`inline-flex overflow-hidden ${priceValueClass(variant)}`}>
      <span className="sr-only">{formatted}</span>
      <span aria-hidden="true" className="inline-flex">
        <AnimatePresence initial={false} mode="popLayout">
          {Array.from(formatted).map((char, index) => (
            <motion.span
              key={`${billing}-${index}-${char}`}
              initial={reducedMotion ? false : { y: 7, opacity: 0, filter: "blur(2px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { duration: 0.46, delay: index * 0.025, ease: [0.22, 1, 0.36, 1] }
              }
              className="inline-block"
            >
              {char}
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    </span>
  );
}

export function PricingPriceBlock({
  price,
  billing,
  currency,
  variant,
  labels,
}: PricingPriceBlockProps) {
  const isCustom = typeof price !== "number";
  const formatted = isCustom ? labels.customPriceLabel : formatPlanPrice(price, currency);
  const subline = isCustom
    ? "\u00A0"
    : billing === "yearly"
      ? labels.billedYearlyNote
      : labels.billedMonthlyNote;

  return (
    <div className="mt-2.5 flex flex-col">
      <div className="flex items-baseline gap-1.5">
        {isCustom ? (
          <span className={priceValueClass(variant)}>{formatted}</span>
        ) : (
          <AnimatedPriceDigits formatted={formatted} billing={billing} variant={variant} />
        )}
        {!isCustom ? (
          <span className="text-xs leading-4 text-muted-foreground">
            {variant === "classic" ? `/${labels.perMonthSuffix}` : labels.perMonthSuffix}
          </span>
        ) : null}
      </div>
      {variant === "clean" ? (
        <span className="mt-0.5 text-xs leading-4 text-muted-foreground">{subline}</span>
      ) : null}
    </div>
  );
}
