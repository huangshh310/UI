/**
 * HeroBentoBlock 的样式变体。
 */
import { cva } from "class-variance-authority";

export const heroFrameVariants = cva(
  "@container relative flex w-full flex-col overflow-hidden rounded-[26px] border border-solid",
  {
    variants: {
      variant: {
        default: "border-border/80 bg-card shadow-xs dark:border-white/10",
        spotlight:
          "border-border/80 bg-card shadow-md dark:border-white/12 dark:shadow-[0_20px_48px_rgba(0,0,0,0.42)]",
        minimal:
          "border-border/75 bg-secondary/25 shadow-none dark:border-white/10 dark:bg-card/80",
      },
      compact: {
        true: "gap-5 p-5 sm:p-6",
        false: "gap-7 p-6 sm:p-8",
      },
    },
    defaultVariants: {
      variant: "default",
      compact: false,
    },
  },
);

export const heroHeaderVariants = cva("relative z-10 flex flex-col gap-4", {
  variants: {
    align: {
      start: "items-start text-left",
      center: "items-center text-center",
    },
  },
  defaultVariants: {
    align: "start",
  },
});

export const heroActionsVariants = cva("flex flex-wrap items-center gap-3 pt-1", {
  variants: {
    align: {
      start: "justify-start",
      center: "justify-center",
    },
  },
  defaultVariants: {
    align: "start",
  },
});

/** 特性卡在宽容器下的列跨度 */
export const heroFeatureSpan = {
  1: "",
  2: "@2xl:col-span-2",
  3: "@2xl:col-span-3",
} as const;
