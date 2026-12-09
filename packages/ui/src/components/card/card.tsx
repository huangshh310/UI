import { cn } from "@matt-ui/utils";
import type { ComponentProps } from "react";
import type { CardFooterProps, CardMediaProps, CardProps } from "./card.types.js";
import { cardMediaVariants, cardVariants } from "./card.variants.js";

export const Card = ({ variant = "default", size = "default", className, ...props }: CardProps) => (
  <div
    data-slot="card"
    data-variant={variant}
    data-size={size}
    className={cn(cardVariants({ variant }), className)}
    {...props}
  />
);

export const CardMedia = ({ aspect = "auto", className, ...props }: CardMediaProps) => (
  <div
    data-slot="card-media"
    data-aspect={aspect}
    className={cn(cardMediaVariants({ aspect }), className)}
    {...props}
  />
);

export const CardHeader = ({ className, ...props }: ComponentProps<"div">) => (
  <div
    data-slot="card-header"
    className={cn(
      "grid auto-rows-min items-start gap-1.5 px-6 pt-6 pb-3 group-data-[size=sm]/card:px-4 group-data-[size=sm]/card:pt-4 group-data-[size=sm]/card:pb-2 has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-action]:gap-x-3",
      className,
    )}
    {...props}
  />
);

export const CardTitle = ({ className, ...props }: ComponentProps<"p">) => (
  <p
    data-slot="card-title"
    className={cn(
      "m-0 font-sans text-[16px] leading-snug font-semibold tracking-[-0.02em] text-card-foreground group-data-[size=sm]/card:text-sm",
      className,
    )}
    {...props}
  />
);

export const CardDescription = ({ className, ...props }: ComponentProps<"p">) => (
  <p
    data-slot="card-description"
    className={cn(
      "m-0 text-[13px] leading-relaxed text-muted-foreground group-data-[size=sm]/card:text-xs",
      className,
    )}
    {...props}
  />
);

export const CardAction = ({ className, ...props }: ComponentProps<"div">) => (
  <div
    data-slot="card-action"
    className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
    {...props}
  />
);

export const CardContent = ({ className, ...props }: ComponentProps<"div">) => (
  <div
    data-slot="card-content"
    className={cn(
      "px-6 py-3 text-sm group-data-[size=sm]/card:px-4 group-data-[size=sm]/card:py-2",
      className,
    )}
    {...props}
  />
);

export const CardFooter = ({ muted = false, className, ...props }: CardFooterProps) => (
  <div
    data-slot="card-footer"
    className={cn(
      "mt-auto flex items-center justify-between gap-2 px-6 py-4 group-data-[size=sm]/card:px-4 group-data-[size=sm]/card:py-3",
      muted &&
        "rounded-b-2xl border-t border-solid border-border bg-muted/50 py-3.5 group-data-[size=sm]/card:py-2.5",
      className,
    )}
    {...props}
  />
);
