/**
 * AiToolCall 视觉变体与默认文案。
 */
import { cva } from "class-variance-authority";
import type { AiToolCallLabels } from "./ai-tool-call.types.js";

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

export const DEFAULT_AI_TOOL_CALL_LABELS: AiToolCallLabels = {
  running: "执行中",
  completed: "已完成",
  error: "失败",
  pending: "排队中",
  input: "Parameters",
  output: "Result",
  copy: "复制",
  copied: "已复制",
  copyPayload: (label) => `复制 ${label}`,
  copiedPayload: (label) => `已复制 ${label}`,
  retry: "重试工具调用",
};
