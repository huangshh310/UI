/**
 * Conversation 的样式定义：抬升卡片/柔光毛玻璃视口、方向性边缘遮罩、阅读栏宽阶梯与悬浮归位按钮。
 */
import { cva } from "class-variance-authority";
import type { ConversationLabels } from "./conversation.types.js";

/** 默认文案 */
export const DEFAULT_CONVERSATION_LABELS: ConversationLabels = {
  emptyTitle: "今天想一起构建什么？",
  scrollToBottom: "回到底部",
  scrollToBottomUnread: (label, count) => `${label}（${count} 条新消息）`,
};

export const CONVERSATION_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const conversationRootVariants = cva(
  "relative flex min-h-0 w-full flex-col overflow-hidden",
  {
    variants: {
      variant: {
        minimal: "bg-transparent",
        surface:
          "rounded-[24px] border border-solid border-border bg-card shadow-[0_14px_38px_-22px_rgba(15,23,42,0.14),0_1px_2px_rgba(15,23,42,0.04)] dark:border-white/10 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_20px_48px_-22px_rgba(0,0,0,0.72)]",
        glass:
          "rounded-[24px] border border-solid border-border/85 bg-card/82 shadow-[0_16px_42px_-22px_rgba(15,23,42,0.16)] backdrop-blur-xl dark:border-white/12 dark:bg-card/72 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_20px_48px_-22px_rgba(0,0,0,0.74)]",
      },
    },
    defaultVariants: {
      variant: "minimal",
    },
  },
);

export const conversationFadeVariants = cva(
  "pointer-events-none absolute inset-x-0 z-10 h-14 transition-opacity duration-(--ui-duration-normal)",
  {
    variants: {
      edge: {
        top: "top-0 bg-gradient-to-b to-transparent",
        bottom: "bottom-0 bg-gradient-to-t to-transparent",
      },
      surface: {
        minimal: "from-background via-background/85",
        surface: "from-card via-card/85",
        glass: "from-card via-card/85",
      },
      visible: {
        true: "opacity-100",
        false: "opacity-0",
      },
    },
    defaultVariants: {
      edge: "top",
      surface: "minimal",
      visible: false,
    },
  },
);

export const conversationContentVariants = cva("mx-auto flex w-full flex-1 flex-col", {
  variants: {
    size: {
      sm: "max-w-xl gap-4 px-4 py-4",
      md: "max-w-2xl gap-5 px-5 py-5",
      lg: "max-w-3xl gap-6 px-6 py-6",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export const conversationEmptyVariants = cva("my-auto flex w-full flex-col justify-center", {
  variants: {
    size: {
      sm: "gap-2.5 py-5",
      md: "gap-3 py-8",
      lg: "gap-4 py-12",
    },
    align: {
      center: "items-center text-center",
      left: "items-start text-left",
    },
  },
  defaultVariants: {
    size: "md",
    align: "center",
  },
});

export const conversationEmptyTitleVariants = cva(
  "m-0 font-sans font-semibold tracking-[-0.03em] text-foreground",
  {
    variants: {
      size: {
        sm: "text-lg leading-snug",
        md: "text-[24px] leading-[1.22] sm:text-[26px]",
        lg: "text-[28px] leading-[1.18] sm:text-[32px]",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export const conversationScrollButtonVariants = cva(
  `pointer-events-auto inline-flex cursor-pointer items-center justify-center rounded-full border border-solid border-border bg-popover/95 font-sans text-xs font-medium text-popover-foreground shadow-[0_8px_24px_-8px_rgba(15,23,42,0.22),0_2px_6px_-2px_rgba(15,23,42,0.08)] backdrop-blur-md transition-[transform,border-color,background-color,box-shadow] duration-(--ui-duration-fast) hover:-translate-y-0.5 hover:border-foreground/22 hover:bg-popover active:translate-y-0 dark:border-white/14 dark:shadow-[0_14px_30px_-8px_rgba(0,0,0,0.72)] dark:hover:border-white/24 ${CONVERSATION_FOCUS_RING}`,
  {
    variants: {
      variant: {
        pill: "h-8 gap-1.5 px-3.5",
        icon: "relative size-8.5",
      },
    },
    defaultVariants: {
      variant: "pill",
    },
  },
);
