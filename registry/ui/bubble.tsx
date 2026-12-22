// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Bubble 与 BubbleGroup：触感雕塑风对话气泡原语。
 *
 * 支持同一发送者连发气泡的有机圆角自动收紧衔接、可选底角微尾标、
 * signal / paper / glass / tinted / outlined / destructive / ghost 七种表面材质，
 * 以及半嵌在气泡底边的悬浮表情贴纸反应栏与快捷回复气泡。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { createContext, type ComponentProps, type ReactNode, useContext, useMemo } from "react";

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
export type BubbleAlign = "start" | "end";

export type BubbleVariant =
  "signal" | "paper" | "glass" | "tinted" | "outlined" | "destructive" | "ghost";

export type BubbleSize = "default" | "sm";

export type BubbleGroupSpacing = "tight" | "normal";

export interface BubbleGroupProps extends ComponentProps<"div"> {
  /** 整组消息的对齐方向，自动透传给内部未显式声明 align 的 Bubble */
  align?: BubbleAlign;
  /** 组内气泡纵向间距：tight 用于连续短消息群组，normal 用于带附注或表态的段落 */
  spacing?: BubbleGroupSpacing;
}

export interface BubbleProps extends ComponentProps<"div"> {
  /** 对齐方向：左侧来信（start）或右侧发出（end）；位于 BubbleGroup 内时默认继承组方向 */
  align?: BubbleAlign;
  /** 表面材质：省略时 start 默认 paper，end 默认 signal */
  variant?: BubbleVariant;
  /** 气泡尺寸规格 */
  size?: BubbleSize;
  /** 是否在发送者底角雕刻轻盈水滴微尾标 */
  tail?: boolean;
}

export interface BubbleContentProps extends ComponentProps<"div"> {}

export interface BubbleMetaProps extends ComponentProps<"div"> {}

export interface BubbleReactionsProps extends ComponentProps<"div"> {}

export interface BubbleReactionProps extends ComponentProps<"button"> {
  /** 表情或图标符号 */
  emoji?: ReactNode;
  /** 表态计数 */
  count?: number;
  /** 当前用户是否已点亮该表态 */
  active?: boolean;
}

export interface BubbleChoiceProps extends ComponentProps<"button"> {}
interface BubbleGroupContextValue {
  align?: BubbleAlign;
}

interface BubbleContextValue {
  align: BubbleAlign;
  variant: BubbleVariant;
  size: BubbleSize;
  tail: boolean;
}

const BubbleGroupContext = createContext<BubbleGroupContextValue>({});

const BubbleContext = createContext<BubbleContextValue>({
  align: "start",
  variant: "paper",
  size: "default",
  tail: false,
});

export const BubbleContent = ({ className, ...props }: BubbleContentProps) => {
  const { align, variant, size, tail } = useContext(BubbleContext);

  return (
    <div
      data-slot="bubble-content"
      data-variant={variant}
      className={cn(bubbleContentVariants({ variant, size, align, tail }), className)}
      {...props}
    />
  );
};

export const BubbleMeta = ({ className, ...props }: BubbleMetaProps) => {
  const { align } = useContext(BubbleContext);

  return (
    <div
      data-slot="bubble-meta"
      className={cn(
        "mt-1 flex items-center gap-1.5 px-1.5 font-mono text-[11px] text-muted-foreground tabular-nums",
        align === "end" ? "justify-end" : "justify-start",
        className,
      )}
      {...props}
    />
  );
};

export const BubbleReactions = ({ className, ...props }: BubbleReactionsProps) => {
  const { align } = useContext(BubbleContext);

  return (
    <div
      data-slot="bubble-reactions"
      className={cn(
        "relative z-10 -mt-2.5 flex flex-wrap items-center gap-1 px-2.5",
        align === "end" ? "justify-end" : "justify-start",
        className,
      )}
      {...props}
    />
  );
};

export const BubbleReaction = ({
  emoji,
  count,
  active = false,
  className,
  type = "button",
  children,
  ...props
}: BubbleReactionProps) => (
  <button
    type={type}
    aria-pressed={active}
    data-slot="bubble-reaction"
    data-active={active ? "true" : "false"}
    className={cn(bubbleReactionVariants({ active }), className)}
    {...props}
  >
    {emoji !== undefined && <span>{emoji}</span>}
    {children}
    {count !== undefined && <span className="font-mono text-[11px] tabular-nums">{count}</span>}
  </button>
);

export const BubbleChoice = ({ className, type = "button", ...props }: BubbleChoiceProps) => (
  <button
    type={type}
    data-slot="bubble-choice"
    className={cn(bubbleChoiceVariants(), className)}
    {...props}
  />
);
export const BubbleGroup = ({
  align = "start",
  spacing = "tight",
  className,
  children,
  ...props
}: BubbleGroupProps) => {
  const ctx = useMemo(() => ({ align }), [align]);

  return (
    <BubbleGroupContext.Provider value={ctx}>
      <div
        data-slot="bubble-group"
        data-align={align}
        data-spacing={spacing}
        className={cn(bubbleGroupVariants({ align, spacing }), className)}
        {...props}
      >
        {children}
      </div>
    </BubbleGroupContext.Provider>
  );
};

export const Bubble = ({
  align,
  variant,
  size = "default",
  tail = false,
  className,
  children,
  ...props
}: BubbleProps) => {
  const group = useContext(BubbleGroupContext);
  const resolvedAlign = align ?? group.align ?? "start";
  const resolvedVariant = variant ?? (resolvedAlign === "end" ? "signal" : "paper");

  const ctx = useMemo(
    () => ({ align: resolvedAlign, variant: resolvedVariant, size, tail }),
    [resolvedAlign, resolvedVariant, size, tail],
  );

  return (
    <BubbleContext.Provider value={ctx}>
      <div
        data-slot="bubble"
        data-align={resolvedAlign}
        data-variant={resolvedVariant}
        data-size={size}
        data-tail={tail ? "true" : "false"}
        className={cn(bubbleRootVariants({ align: resolvedAlign }), className)}
        {...props}
      >
        {children}
      </div>
    </BubbleContext.Provider>
  );
};
