/**
 * Message 的样式定义：极简无框助手正文、纯轻表面用户气泡、统一单层焦点环与异常横幅。
 */
import type { MessageLabels } from "./message.types.js";
import { cva } from "class-variance-authority";

export const MESSAGE_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const MESSAGE_PAGER_BTN = `inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40 ${MESSAGE_FOCUS_RING}`;

export const messageContentVariants = cva("font-sans", {
  variants: {
    from: {
      user: "max-w-[82%] bg-secondary/85 text-foreground dark:bg-white/[0.09]",
      assistant: "w-full text-foreground",
      system:
        "rounded-full border border-solid border-border/80 bg-muted/50 px-3 py-1 text-[11.5px] text-muted-foreground dark:border-white/10 dark:bg-white/[0.05]",
    },
    variant: {
      default: "",
      compact: "",
      flat: "",
    },
  },
  compoundVariants: [
    {
      from: "user",
      variant: "default",
      class: "rounded-[20px] rounded-br-[6px] px-4 py-2.5 text-[14px] leading-relaxed",
    },
    {
      from: "user",
      variant: "compact",
      class: "rounded-2xl rounded-br-sm px-3 py-2 text-xs leading-relaxed",
    },
    {
      from: "user",
      variant: "flat",
      class:
        "max-w-full rounded-2xl border border-solid border-border/75 bg-muted/40 px-4 py-2.5 text-[14px] leading-relaxed dark:border-white/10 dark:bg-white/[0.05]",
    },
    { from: "assistant", variant: "default", class: "text-[14.5px] leading-[1.78]" },
    { from: "assistant", variant: "compact", class: "text-[13px] leading-6" },
    { from: "assistant", variant: "flat", class: "text-[14.5px] leading-[1.78]" },
  ],
  defaultVariants: {
    from: "assistant",
    variant: "default",
  },
});

export const messageActionVariants = cva(
  `inline-flex h-7 min-w-7 cursor-pointer items-center justify-center gap-1 rounded-lg border border-solid border-transparent bg-transparent px-1.5 font-sans text-xs transition-colors duration-(--ui-duration-fast) ${MESSAGE_FOCUS_RING}`,
  {
    variants: {
      tone: {
        default: "text-muted-foreground hover:bg-accent/70 hover:text-foreground",
        destructive: "text-muted-foreground hover:bg-destructive/12 hover:text-destructive",
      },
      active: {
        true: "border-border bg-secondary/85 text-foreground hover:bg-secondary dark:border-white/10 dark:bg-white/12",
        false: "",
      },
    },
    defaultVariants: {
      tone: "default",
      active: false,
    },
  },
);

export const MESSAGE_STREAMING_TEXT_CLASS = "whitespace-pre-wrap";

export const MESSAGE_RECEIPT_CLASS =
  "flex items-center gap-1 font-sans text-[11px] leading-4 text-muted-foreground tabular-nums";

export const MESSAGE_RECEIPT_ICON_CLASS = "size-3 shrink-0";

/** Message 的默认文案 */
export const DEFAULT_MESSAGE_LABELS: MessageLabels = {
  stopped: "已停止生成",
  error: "回复生成中断，请重试。",
  retry: "重试生成",
  copied: "已复制",
  editField: "编辑消息内容",
  editHint: "⌘↵ 保存 · Esc 取消",
  cancel: "取消",
  save: "保存并重发",
  previousBranch: "上一分支版本",
  nextBranch: "下一分支版本",
  receipt: { sending: "发送中…", sent: "已送达", read: "已读" },
  edited: "已编辑",
};
