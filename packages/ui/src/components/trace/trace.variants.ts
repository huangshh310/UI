/**
 * Trace 的样式定义：发丝缩进参考线、状态徽章与失败行底色，均使用语义 Token。
 */
import { cva } from "class-variance-authority";

export const traceRootVariants = cva("flex w-full flex-col gap-0.5 font-sans text-foreground");

export const traceRowVariants = cva(
  "flex items-center gap-0.5 rounded-lg transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      status: {
        pending: "",
        running: "",
        success: "",
        failed: "bg-destructive/6",
      },
    },
    defaultVariants: {
      status: "pending",
    },
  },
);

export const traceToggleVariants = cva(
  "flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 appearance-none rounded-lg border-0 bg-transparent px-2 py-1.5 text-left font-sans text-[13px] text-foreground outline-none select-none hover:bg-accent/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
);

export const traceBadgeVariants = cva(
  "ml-1 shrink-0 rounded-md border border-solid px-1.5 py-0.5 text-[10px] leading-none font-medium",
  {
    variants: {
      status: {
        pending: "border-border/70 bg-secondary/60 text-muted-foreground",
        running: "border-info/25 bg-info/10 text-info",
        success: "border-success/25 bg-success/10 text-success",
        failed: "border-destructive/25 bg-destructive/10 text-destructive",
      },
    },
    defaultVariants: {
      status: "pending",
    },
  },
);

export const traceIconVariants = cva("inline-flex size-4 shrink-0 items-center justify-center", {
  variants: {
    status: {
      pending: "text-muted-foreground",
      running: "text-info",
      success: "text-success",
      failed: "text-destructive",
    },
  },
  defaultVariants: {
    status: "pending",
  },
});

export const traceGroupVariants = cva(
  "ml-4 flex flex-col gap-0.5 border-l border-solid border-border/75 pl-2 dark:border-white/12",
);
