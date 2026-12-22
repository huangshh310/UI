/**
 * Bubble 的样式定义：有机连续群组圆角衔接、顶边微光材质体系与边缘悬浮反应贴纸。
 */
import { cva } from "class-variance-authority";

export const bubbleGroupVariants = cva("flex w-full min-w-0 flex-col font-sans", {
  variants: {
    align: {
      start:
        "items-start [&>[data-slot=bubble]:not(:only-child):first-child_[data-slot=bubble-content]]:rounded-bl-[6px] [&>[data-slot=bubble]:not(:first-child):not(:last-child)_[data-slot=bubble-content]]:rounded-l-[6px] [&>[data-slot=bubble]:not(:only-child):last-child_[data-slot=bubble-content]]:rounded-tl-[6px]",
      end: "items-end [&>[data-slot=bubble]:not(:only-child):first-child_[data-slot=bubble-content]]:rounded-br-[6px] [&>[data-slot=bubble]:not(:first-child):not(:last-child)_[data-slot=bubble-content]]:rounded-r-[6px] [&>[data-slot=bubble]:not(:only-child):last-child_[data-slot=bubble-content]]:rounded-tr-[6px]",
    },
    spacing: {
      tight: "gap-1",
      normal: "gap-2.5",
    },
  },
  defaultVariants: {
    align: "start",
    spacing: "tight",
  },
});

export const bubbleRootVariants = cva("group/bubble relative flex w-fit max-w-[82%] flex-col", {
  variants: {
    align: {
      start: "self-start items-start",
      end: "self-end items-end",
    },
  },
  defaultVariants: {
    align: "start",
  },
});

export const bubbleContentVariants = cva(
  "relative box-border max-w-full rounded-[22px] font-sans leading-relaxed break-words transition-[background-color,border-color,box-shadow,transform] duration-(--ui-duration-fast) ease-(--ui-ease-out) motion-reduce:transition-none",
  {
    variants: {
      variant: {
        signal:
          "border-0 bg-signal text-signal-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_6px_18px_-6px_color-mix(in_oklab,var(--ui-signal)_48%,transparent)]",
        paper:
          "border border-solid border-border bg-card text-foreground shadow-[inset_0_1px_0_var(--ui-specular),0_2px_10px_-2px_color-mix(in_oklab,var(--ui-shadow-color)_7%,transparent)]",
        glass:
          "border border-solid border-border/80 bg-card/74 text-foreground shadow-[inset_0_1px_0_var(--ui-specular),0_4px_16px_-4px_color-mix(in_oklab,var(--ui-shadow-color)_8%,transparent)] backdrop-blur-xl",
        tinted:
          "border border-solid border-signal/25 bg-signal/10 text-foreground dark:border-signal/35 dark:bg-signal/18",
        outlined: "border border-solid border-border bg-transparent text-foreground",
        destructive:
          "border border-solid border-destructive/40 bg-destructive/[0.08] text-destructive dark:border-destructive/50 dark:bg-destructive/[0.14]",
        ghost: "rounded-none border-0 bg-transparent px-0.5 py-0.5 text-foreground shadow-none",
      },
      size: {
        default: "px-4 py-2.5 text-sm",
        sm: "px-3.5 py-2 text-[13px]",
      },
      align: {
        start: "",
        end: "",
      },
      tail: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      {
        variant: "ghost",
        size: ["default", "sm"],
        className: "px-0.5 py-0.5",
      },
      {
        tail: true,
        align: "start",
        variant: ["signal", "paper", "glass", "tinted", "outlined", "destructive"],
        className: "rounded-bl-[5px]",
      },
      {
        tail: true,
        align: "end",
        variant: ["signal", "paper", "glass", "tinted", "outlined", "destructive"],
        className: "rounded-br-[5px]",
      },
    ],
    defaultVariants: {
      variant: "paper",
      size: "default",
      align: "start",
      tail: false,
    },
  },
);

export const bubbleReactionVariants = cva(
  "box-border inline-flex h-6 cursor-pointer items-center gap-1 rounded-full border-0 px-2 font-sans text-xs font-medium shadow-xs ring-1 transition-[transform,background-color,color,box-shadow] duration-(--ui-duration-fast) ease-(--ui-ease-out) outline-none hover:-translate-y-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
  {
    variants: {
      active: {
        true: "bg-card text-info ring-signal/55 shadow-[0_2px_8px_-2px_color-mix(in_oklab,var(--ui-signal)_35%,transparent)]",
        false: "bg-card text-muted-foreground ring-border hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: {
      active: false,
    },
  },
);

export const bubbleChoiceVariants = cva(
  "box-border inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid border-signal/30 bg-signal/[0.08] px-3.5 py-2 font-sans text-sm font-medium text-foreground shadow-2xs transition-[transform,background-color,border-color,box-shadow] duration-(--ui-duration-fast) ease-(--ui-ease-out) outline-none hover:-translate-y-0.5 hover:border-signal/55 hover:bg-signal/[0.14] hover:shadow-xs active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-signal/40 dark:bg-signal/[0.16] dark:hover:bg-signal/[0.24]",
);
