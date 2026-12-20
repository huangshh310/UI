/**
 * AiTestResults 的样式变体。
 */
import { cva } from "class-variance-authority";

export const aiTestResultsContainerVariants = cva("w-full text-foreground", {
  variants: {
    variant: {
      card: "overflow-hidden rounded-2xl border border-solid border-border/85 bg-card shadow-[0_10px_34px_-18px_rgba(15,23,42,0.12)] dark:border-white/10 dark:shadow-[0_20px_48px_-18px_rgba(0,0,0,0.72)]",
      seamless: "bg-transparent p-0",
    },
  },
  defaultVariants: {
    variant: "card",
  },
});

export const TEST_RESULTS_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";
