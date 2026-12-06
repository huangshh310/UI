/**
 * AiToolCall 视觉变体与状态文案映射表。
 */
import { cva } from "class-variance-authority";
import type { AiToolCallStatus } from "./ai-tool-call.types.js";

export const toolCallShellVariants = cva(
  "w-full overflow-hidden rounded-2xl border border-solid transition-colors",
  {
    variants: {
      variant: {
        card: "border-border/85 bg-card text-card-foreground shadow-[0_10px_28px_-16px_rgba(15,23,42,0.14),0_1px_3px_rgba(15,23,42,0.04)] dark:border-white/10",
        compact: "border-border/80 bg-card/95 text-card-foreground dark:border-white/10",
        obsidian:
          "[color-scheme:dark] border-white/12 bg-zinc-950 text-zinc-100 shadow-[0_18px_42px_-20px_rgba(0,0,0,0.8)]",
      },
    },
    defaultVariants: {
      variant: "card",
    },
  },
);

export const TOOL_STATUS_LABEL: Record<AiToolCallStatus, string> = {
  running: "执行中",
  completed: "已完成",
  error: "失败",
  pending: "排队中",
};
