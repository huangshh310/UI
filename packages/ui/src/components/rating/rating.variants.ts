/**
 * Rating 的样式定义。
 *
 * 填充层用绝对定位的 overflow-hidden 覆盖层按百分比裁切：
 * 底星是 muted 描边星，覆盖层里是 warning 实心星，
 * 宽度由 --rating-fill 驱动，分数小数部分自然呈现为部分填充。
 */
import { cva } from "class-variance-authority";

export const ratingVariants = cva("flex items-center", {
  variants: {
    size: {
      sm: "gap-1.5",
      default: "gap-2",
      lg: "gap-2.5",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

export const ratingStarVariants = cva("relative inline-flex shrink-0", {
  variants: {
    size: {
      sm: "size-4",
      default: "size-5",
      lg: "size-6",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

export const ratingValueVariants = cva("text-muted-foreground tabular-nums", {
  variants: {
    size: {
      sm: "text-xs",
      default: "text-sm",
      lg: "text-base",
    },
  },
  defaultVariants: {
    size: "default",
  },
});
