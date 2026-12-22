/**
 * PromptQueue 的样式映射（纯类型化 Tailwind 查表，不引入 cva）。
 */
import type { PromptQueueSize, PromptQueueVariant } from "./prompt-queue.types.js";

export const PROMPT_QUEUE_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const PROMPT_QUEUE_COLLAPSE_TRANSITION = {
  duration: 0.18,
  ease: [0.22, 1, 0.36, 1] as const,
};

export const PROMPT_QUEUE_ACTION_BTN = `inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-solid border-transparent bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground dark:hover:bg-white/[0.08] ${PROMPT_QUEUE_FOCUS_RING}`;

export const PROMPT_QUEUE_SHELL_VARIANT: Record<PromptQueueVariant, string> = {
  default:
    "border-border/85 bg-card shadow-[0_8px_24px_-16px_rgba(15,23,42,0.14)] dark:border-white/10 dark:bg-card/90",
  glass:
    "border-border/80 bg-popover/90 shadow-[0_12px_32px_-18px_rgba(15,23,42,0.18)] backdrop-blur-xl dark:border-white/12 dark:bg-popover/85",
  elevated:
    "border-border/85 bg-card shadow-[0_14px_36px_-18px_rgba(15,23,42,0.18),0_1px_3px_rgba(15,23,42,0.05)] dark:border-white/12",
};

export const PROMPT_QUEUE_ROW_SIZE: Record<PromptQueueSize, string> = {
  sm: "px-3.5 py-2",
  md: "px-4 py-2.5",
};

export const PROMPT_QUEUE_HEADER_SIZE: Record<PromptQueueSize, string> = {
  sm: "px-3.5 py-2",
  md: "px-4 py-2.5",
};
