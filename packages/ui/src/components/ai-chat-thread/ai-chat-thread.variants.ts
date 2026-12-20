/**
 * AiChatThread 视觉变体与默认文案。
 */
import { cva } from "class-variance-authority";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AiChatThreadLabels } from "./ai-chat-thread.types.js";

export const chatThreadVariants = cva("relative flex w-full flex-col text-card-foreground", {
  variants: {
    variant: {
      card: "gap-6 rounded-[24px] border border-solid border-border/85 bg-card p-6 shadow-[0_10px_34px_-18px_rgba(15,23,42,0.12)] dark:border-white/10 dark:shadow-[0_20px_48px_-18px_rgba(0,0,0,0.72)]",
      seamless: "gap-6 bg-transparent p-0",
      compact:
        "gap-4 rounded-2xl border border-solid border-border/85 bg-card p-4 shadow-xs dark:border-white/10",
    },
  },
  defaultVariants: {
    variant: "card",
  },
});

export const CHAT_ACTION_BTN =
  "inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-solid border-transparent bg-transparent text-muted-foreground transition-colors hover:bg-secondary/80 hover:text-foreground outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

export const DEFAULT_AI_CHAT_THREAD_LABELS: AiChatThreadLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "还没有对话",
  messages: "对话消息",
  placeholder: "继续聊聊，或补充你的偏好…",
  send: "发送追问",
  stop: "停止生成",
  copy: "复制回复",
  copied: "已复制回复",
  regenerate: "重新生成",
  voteUp: "赞同回复",
  voteDown: "改进回复",
  prevVariant: "上一版本回复",
  nextVariant: "下一版本回复",
  variantPosition: (index, count) => `${index} / ${count}`,
  generating: "生成中",
  processing: "正在整理思路与资料",
  thought: (duration) => `已思考 ${duration}`,
  sources: (count) => `参考 ${count} 处来源`,
  searched: (query) => `检索「${query}」`,
  citations: "参考来源",
  openSource: (label) => `打开 ${label}`,
  tableCorner: "项目",
};
