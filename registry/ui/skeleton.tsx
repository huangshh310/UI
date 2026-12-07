// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
import { cn } from "@/lib/utils";
import { type ComponentProps } from "react";

export const SKELETON_SHAPE_CLASS: Record<SkeletonShape, string> = {
  line: "h-4 w-full rounded-md",
  text: "h-3.5 w-full rounded-md",
  circle: "size-10 rounded-full",
  card: "h-28 w-full rounded-2xl",
  rounded: "h-10 w-full rounded-xl",
};

export const SKELETON_VARIANT_CLASS: Record<SkeletonVariant, string> = {
  pulse: "bg-foreground/[0.08] animate-pulse motion-reduce:animate-none dark:bg-foreground/[0.12]",
  shimmer:
    "bg-foreground/[0.07] dark:bg-foreground/[0.10] after:pointer-events-none after:absolute after:inset-0 after:animate-[pulse_1.5s_ease-in-out_infinite] after:bg-gradient-to-r after:from-transparent after:via-card/85 after:to-transparent dark:after:via-foreground/[0.14] motion-reduce:after:animate-none",
};
export type SkeletonVariant = "pulse" | "shimmer";
export type SkeletonShape = "line" | "text" | "circle" | "card" | "rounded";

export interface SkeletonProps extends ComponentProps<"div"> {
  /** 动画形态 */
  variant?: SkeletonVariant;
  /** 预设几何形态 */
  shape?: SkeletonShape;
}
export const Skeleton = ({
  variant = "pulse",
  shape = "line",
  className,
  ...props
}: SkeletonProps) => (
  <div
    aria-hidden="true"
    data-slot="skeleton"
    data-variant={variant}
    data-shape={shape}
    className={cn(
      "relative overflow-hidden",
      SKELETON_SHAPE_CLASS[shape],
      SKELETON_VARIANT_CLASS[variant],
      className,
    )}
    {...props}
  />
);
