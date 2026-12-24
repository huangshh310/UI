import { cn } from "@matt-ui/utils";
import type { PricingPlansStyleVariant } from "./pricing-plans.types.js";

export const pricingRootClass = (variant: PricingPlansStyleVariant) =>
  cn(
    "@container relative box-border flex w-full max-w-[920px] min-w-0 flex-col items-center text-foreground antialiased",
    variant === "classic"
      ? "rounded-2xl bg-secondary/55 px-4 py-7 shadow-[0_0_0_0.5px_var(--ui-border)] @[640px]:px-6"
      : "bg-transparent",
  );

export const pricingTitleClass = (variant: PricingPlansStyleVariant) =>
  cn(
    "m-0 text-center text-foreground",
    variant === "classic"
      ? "text-xl leading-7 font-semibold tracking-[-0.015em]"
      : "text-2xl leading-8 font-medium tracking-[-0.02em]",
  );

export const pricingSubtitleClass = (variant: PricingPlansStyleVariant) =>
  cn(
    "m-0 mt-1.5 text-center text-muted-foreground",
    variant === "classic" ? "text-[15px] leading-6" : "text-[13px] leading-5",
  );

export const pricingGridClass = (count: number) => {
  if (count <= 1) return "grid w-full max-w-[340px] grid-cols-1 gap-4";
  if (count === 2) return "grid w-full max-w-[680px] grid-cols-1 gap-4 @[580px]:grid-cols-2";
  if (count === 4) return "grid w-full max-w-[680px] grid-cols-1 gap-4 @[580px]:grid-cols-2";
  return "grid w-full max-w-[420px] grid-cols-1 gap-4 @[780px]:max-w-none @[780px]:grid-cols-3";
};

export const pricingCardClass = (variant: PricingPlansStyleVariant, featured: boolean) =>
  cn(
    "box-border flex min-w-0 flex-col self-start bg-card text-left transition-shadow duration-(--ui-duration-fast) motion-reduce:transition-none",
    variant === "classic" ? "rounded-[14px] p-4" : "rounded-[12px] p-5",
    variant === "classic" &&
      (featured
        ? "border border-signal shadow-[0_0_0_3px_var(--ui-info-soft)]"
        : "border border-border shadow-[0_1px_2px_rgba(0,0,0,0.04)]"),
    variant === "clean" &&
      (featured
        ? "shadow-[0_0_0_0.5px_var(--ui-signal),0_2px_10px_-2px_rgba(0,112,214,0.12)]"
        : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)]"),
  );

export const pricingCtaClass = (variant: PricingPlansStyleVariant, featured: boolean) => {
  const solid = variant === "classic" || featured;
  return cn(
    "box-border inline-flex w-full cursor-pointer appearance-none items-center justify-center rounded-lg border-0 px-3 text-xs font-medium transition-all duration-(--ui-duration-fast) outline-none active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none motion-reduce:active:scale-100",
    variant === "classic"
      ? "h-7 [@media(pointer:coarse)]:h-9"
      : "h-8 [@media(pointer:coarse)]:h-10",
    solid
      ? "bg-primary text-primary-foreground hover:bg-primary/90"
      : "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)] hover:bg-secondary/60",
  );
};

export const pricingBillingTrackClass = (variant: PricingPlansStyleVariant) =>
  cn(
    "m-0 mt-5 border-0 relative box-border p-0.5 select-none",
    variant === "classic"
      ? "grid w-[188px] grid-cols-2 rounded-[10px] bg-card shadow-[0_0_0_0.5px_var(--ui-border)]"
      : "inline-flex items-center rounded-lg bg-secondary/80",
  );
