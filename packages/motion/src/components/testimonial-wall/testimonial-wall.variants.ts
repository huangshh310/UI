import { cn } from "@matt-ui/utils";
import type {
  TestimonialWallColumns,
  TestimonialWallStyleVariant,
} from "./testimonial-wall.types.js";

export const wallRootClass = () =>
  "@container relative box-border flex w-full max-w-[960px] min-w-0 flex-col items-center text-foreground antialiased";

export const wallEyebrowClass = (variant: TestimonialWallStyleVariant) =>
  cn(
    "m-0 text-center text-muted-foreground",
    variant === "classic"
      ? "text-sm leading-5 font-normal"
      : "text-[10px] leading-4 font-medium tracking-[0.06em] uppercase",
  );

export const wallTitleClass = (variant: TestimonialWallStyleVariant) =>
  cn(
    "m-0 mt-1.5 text-center text-foreground",
    variant === "classic"
      ? "text-[28px] leading-9 font-semibold tracking-tight"
      : "text-2xl leading-8 font-medium tracking-[-0.015em]",
  );

export const wallGridClass = (
  colCount: TestimonialWallColumns,
  variant: TestimonialWallStyleVariant,
  anyDragging: boolean,
) =>
  cn(
    "relative box-border grid w-full px-3",
    colCount === 1 ? "grid-cols-1" : colCount === 2 ? "grid-cols-2" : "grid-cols-3",
    variant === "classic" ? "gap-3.5 @[740px]:gap-4" : "gap-3 @[740px]:gap-4",
    !anyDragging &&
      (variant === "classic"
        ? "[&:has([data-tw-card]:hover)_[data-tw-card]:not(:hover)]:opacity-62"
        : "[&:has([data-tw-card]:hover)_[data-tw-card]:not(:hover)]:opacity-60"),
  );

export const wallCardClass = (variant: TestimonialWallStyleVariant) =>
  cn(
    "group/card relative box-border m-0 flex flex-col bg-card text-left transition-[transform,opacity,box-shadow] duration-[320ms] ease-(--ui-ease-standard) has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring motion-reduce:transition-none",
    variant === "classic"
      ? "gap-3.5 rounded-2xl border border-border px-5 py-[18px] shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:-translate-y-[3px] hover:shadow-[0_6px_18px_-6px_rgba(0,0,0,0.1)]"
      : "gap-4 rounded-[12px] p-[18px] shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)] hover:-translate-y-0.5 hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_4px_14px_-4px_rgba(0,0,0,0.1)] @[480px]:p-5",
  );
