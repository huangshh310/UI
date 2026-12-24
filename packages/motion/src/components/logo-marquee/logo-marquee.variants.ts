import { cn } from "@matt-ui/utils";
import type { LogoMarqueeLabelsMode, LogoMarqueeStyleVariant } from "./logo-marquee.types.js";

export const logoMarqueeRootClass = (variant: LogoMarqueeStyleVariant) =>
  cn(
    "@container relative box-border flex w-full min-w-0 flex-col items-center text-foreground antialiased",
    "[--lm-g:calc(var(--lm-gap)*0.62)] @[520px]:[--lm-g:var(--lm-gap)]",
    variant === "classic"
      ? "[--lm-h:22px] @[520px]:[--lm-h:28px]"
      : "[--lm-h:20px] @[520px]:[--lm-h:24px]",
  );

export const logoMarqueeCaptionClass = (variant: LogoMarqueeStyleVariant) =>
  cn(
    "m-0 mb-5 text-center text-muted-foreground select-none",
    variant === "classic"
      ? "text-sm leading-5 font-normal"
      : "text-[10px] leading-4 font-medium tracking-[0.06em] uppercase",
  );

export const logoMarqueeRowsClass = (variant: LogoMarqueeStyleVariant) =>
  cn(
    "flex w-full min-w-0 flex-col",
    variant === "classic" ? "gap-4 @[520px]:gap-5" : "gap-5 @[520px]:gap-6",
  );

export const logoMarqueeViewportClass = (opts: {
  variant: LogoMarqueeStyleVariant;
  grayscale: boolean;
  dragging: boolean;
  focusableViewport: boolean;
}) =>
  cn(
    "group/row relative box-border w-full overflow-hidden py-1.5 select-none touch-pan-y",
    opts.dragging ? "cursor-grabbing" : "cursor-grab",
    opts.focusableViewport &&
      "rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    !opts.grayscale &&
      !opts.dragging &&
      (opts.variant === "classic"
        ? "[&:has([data-lm-item]:hover)_[data-lm-item]:not(:hover)]:opacity-75"
        : "[&:has([data-lm-item]:hover)_[data-lm-item]:not(:hover)]:opacity-60"),
  );

export const logoMarqueeItemClass = (opts: {
  labels: LogoMarqueeLabelsMode;
  variant: LogoMarqueeStyleVariant;
  interactive: boolean;
}) =>
  cn(
    "group/item box-border inline-flex shrink-0 appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 no-underline outline-none transition-[color,opacity,filter] ease-(--ui-ease-standard) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none",
    opts.variant === "classic" ? "duration-[260ms]" : "duration-[240ms]",
    opts.interactive ? "cursor-pointer" : "cursor-inherit",
    opts.interactive &&
      (opts.variant === "classic"
        ? "min-h-8 [@media(pointer:coarse)]:min-h-10"
        : "min-h-8 [@media(pointer:coarse)]:min-h-11"),
    opts.labels === "below" && "flex-col gap-1.5",
    opts.labels === "beside" &&
      (opts.variant === "classic"
        ? "flex-row gap-[calc(var(--lm-h)*0.32)]"
        : "flex-row gap-[calc(var(--lm-h)*0.36)]"),
  );

export const logoMarqueeMarkClass = (opts: { grayscale: boolean; dragging: boolean }) =>
  cn(
    "inline-flex h-[calc(var(--lm-h)*var(--lm-scale,1))] max-w-[calc(var(--lm-h)*5)] shrink-0 items-center justify-center transition-[color,opacity,filter] duration-[240ms] ease-(--ui-ease-standard) motion-reduce:transition-none [&>svg]:block [&>svg]:h-full [&>svg]:w-auto",
    !opts.grayscale && "text-[color:var(--lm-brand,var(--ui-foreground))]",
    opts.grayscale && opts.dragging && "text-muted-foreground opacity-70",
    opts.grayscale &&
      !opts.dragging &&
      "text-muted-foreground opacity-70 group-hover/item:text-[color:var(--lm-brand,var(--ui-foreground))] group-hover/item:opacity-100 group-focus-visible/item:text-[color:var(--lm-brand,var(--ui-foreground))] group-focus-visible/item:opacity-100",
  );

export const logoMarqueeImgClass = (opts: { grayscale: boolean; dragging: boolean }) =>
  cn(
    "block h-full w-auto max-w-full object-contain transition-[opacity,filter] duration-[240ms] ease-(--ui-ease-standard) motion-reduce:transition-none",
    opts.grayscale && opts.dragging && "opacity-60 grayscale",
    opts.grayscale &&
      !opts.dragging &&
      "opacity-60 grayscale group-hover/item:opacity-100 group-hover/item:grayscale-0 group-focus-visible/item:opacity-100 group-focus-visible/item:grayscale-0",
  );

export const logoMarqueeTileClass = (opts: { grayscale: boolean; dragging: boolean }) =>
  cn(
    "inline-flex size-(--lm-h) shrink-0 items-center justify-center rounded-md bg-secondary text-xs font-semibold transition-colors duration-[240ms] ease-(--ui-ease-standard) motion-reduce:transition-none",
    !opts.grayscale && "text-[color:var(--lm-brand,var(--ui-foreground))]",
    opts.grayscale && opts.dragging && "text-muted-foreground",
    opts.grayscale &&
      !opts.dragging &&
      "text-muted-foreground group-hover/item:text-[color:var(--lm-brand,var(--ui-foreground))] group-focus-visible/item:text-[color:var(--lm-brand,var(--ui-foreground))]",
  );

export const logoMarqueeWordmarkClass = (opts: {
  labels: LogoMarqueeLabelsMode;
  variant: LogoMarqueeStyleVariant;
  grayscale: boolean;
  dragging: boolean;
}) =>
  cn(
    "whitespace-nowrap transition-colors duration-[240ms] ease-(--ui-ease-standard) motion-reduce:transition-none",
    opts.labels === "below" && "text-[11px] leading-4 font-medium tracking-[0.01em]",
    opts.labels === "beside" &&
      (opts.variant === "classic"
        ? "text-[calc(var(--lm-h)*0.68)] leading-[1.15] font-semibold tracking-[-0.025em]"
        : "text-[calc(var(--lm-h)*0.66)] leading-[1.2] font-medium tracking-[-0.01em]"),
    !opts.grayscale && "text-foreground",
    opts.grayscale && opts.dragging && "text-muted-foreground",
    opts.grayscale &&
      !opts.dragging &&
      "text-muted-foreground group-hover/item:text-foreground group-focus-visible/item:text-foreground",
  );
