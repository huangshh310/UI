/**
 * CommentThread 的表面与已解决态样式。
 */
import { cva } from "class-variance-authority";

export const commentThreadVariants = cva(
  "w-full overflow-hidden rounded-2xl border border-solid border-border/75 bg-card font-sans text-foreground shadow-sm transition-colors duration-300 motion-reduce:transition-none dark:border-white/10",
  {
    variants: {
      resolved: {
        true: "border-emerald-500/45 dark:border-emerald-400/35",
        false: "",
      },
    },
    defaultVariants: {
      resolved: false,
    },
  },
);

export const COMMENT_THREAD_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
