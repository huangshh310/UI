/**
 * AiResponse 的样式映射（纯类型化 Tailwind 查表，不引入 cva）。
 */
import type { AiResponseSize, AiResponseVariant } from "./ai-response.types.js";

export const AI_RESPONSE_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

export const AI_RESPONSE_COLLAPSE_TRANSITION = {
  duration: 0.2,
  ease: [0.22, 1, 0.36, 1] as const,
};

export const AI_RESPONSE_ACTION_BTN = `inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-solid border-transparent bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-secondary/80 hover:text-foreground dark:hover:bg-white/[0.08] ${AI_RESPONSE_FOCUS_RING}`;

export const AI_RESPONSE_TRIGGER_BTN = `inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border/80 bg-muted/45 px-2.5 py-1 font-sans text-[11.5px] font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:border-foreground/20 hover:bg-secondary/75 hover:text-foreground dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] ${AI_RESPONSE_FOCUS_RING}`;

export const AI_RESPONSE_SHELL_VARIANT: Record<AiResponseVariant, string> = {
  card: "rounded-[22px] border border-solid border-border/85 bg-card shadow-[0_10px_34px_-18px_rgba(15,23,42,0.12)] dark:border-white/10 dark:shadow-[0_20px_48px_-18px_rgba(0,0,0,0.72)]",
  ghost: "border-0 bg-transparent",
  glass:
    "rounded-[22px] border border-solid border-border/85 bg-popover/90 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-popover/85",
};

export const AI_RESPONSE_SHELL_PADDING: Record<AiResponseSize, string> = {
  sm: "p-4",
  md: "p-6",
};
