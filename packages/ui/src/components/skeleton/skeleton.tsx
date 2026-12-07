import { cn } from "@matt-ui/utils";
import type { SkeletonProps } from "./skeleton.types.js";
import { SKELETON_SHAPE_CLASS, SKELETON_VARIANT_CLASS } from "./skeleton.variants.js";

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
