// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { type ComponentProps } from "react";

export const cardVariants = cva(
  "group/card relative flex flex-col rounded-2xl border border-solid text-card-foreground",
  {
    variants: {
      variant: {
        default:
          "border-border bg-card shadow-[inset_0_1px_0_var(--ui-specular),0_1px_2px_color-mix(in_oklab,var(--ui-shadow-color)_5%,transparent)]",
        elevated:
          "border-border bg-card shadow-[inset_0_1px_0_var(--ui-specular),0_10px_28px_-10px_color-mix(in_oklab,var(--ui-shadow-color)_14%,transparent)]",
        interactive:
          "border-border bg-card shadow-[inset_0_1px_0_var(--ui-specular),0_2px_8px_-2px_color-mix(in_oklab,var(--ui-shadow-color)_7%,transparent)] transition-[border-color,box-shadow,transform] duration-(--ui-duration-fast) ease-out hover:-translate-y-0.5 hover:border-input hover:shadow-md active:translate-y-0 motion-reduce:transform-none",
        glass:
          "border-border/80 bg-card/74 shadow-[inset_0_1px_0_var(--ui-specular),0_4px_18px_-4px_color-mix(in_oklab,var(--ui-shadow-color)_8%,transparent)] backdrop-blur-xl backdrop-saturate-150",
        subtle: "border-transparent bg-muted/65 shadow-none",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export const cardMediaVariants = cva(
  "relative overflow-hidden bg-muted first:rounded-t-2xl last:rounded-b-2xl [&_img]:block [&_img]:size-full [&_img]:object-cover [&_img]:transition-transform [&_img]:duration-(--ui-duration-slow) [&_img]:ease-(--ui-ease-out) group-hover/card:data-[zoom=true]:[&_img]:scale-[1.03] motion-reduce:[&_img]:transition-none",
  {
    variants: {
      aspect: {
        auto: "",
        video: "aspect-video",
        wide: "aspect-[16/9]",
        square: "aspect-square",
      },
    },
    defaultVariants: {
      aspect: "auto",
    },
  },
);
export type CardVariant = "default" | "elevated" | "interactive" | "glass" | "subtle";
export type CardSize = "default" | "sm";
export type CardMediaAspect = "auto" | "video" | "wide" | "square";

export interface CardProps extends ComponentProps<"div"> {
  /** 视觉层级变体 */
  variant?: CardVariant;
  /** 内边距密度规格 */
  size?: CardSize;
}

export interface CardMediaProps extends ComponentProps<"div"> {
  /** 封面媒体纵横比预设 */
  aspect?: CardMediaAspect;
}

export interface CardFooterProps extends ComponentProps<"div"> {
  /** 是否使用浅灰底托盘样式并带顶部发丝分隔线 */
  muted?: boolean;
}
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
