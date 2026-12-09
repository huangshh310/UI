"use client";

/**
 * Bubble 的上下文与组合子部件：
 * BubbleContent（材质主体）、BubbleMeta（时间/发送者微标）、
 * BubbleReactions / BubbleReaction（边缘悬浮贴纸反应条）与 BubbleChoice（快捷回复气泡）。
 */
import { cn } from "@matt-ui/utils";
import { createContext, useContext } from "react";
import type {
  BubbleAlign,
  BubbleChoiceProps,
  BubbleContentProps,
  BubbleMetaProps,
  BubbleReactionProps,
  BubbleReactionsProps,
  BubbleSize,
  BubbleVariant,
} from "./bubble.types.js";
import {
  bubbleChoiceVariants,
  bubbleContentVariants,
  bubbleReactionVariants,
} from "./bubble.variants.js";

export interface BubbleGroupContextValue {
  align?: BubbleAlign;
}

export interface BubbleContextValue {
  align: BubbleAlign;
  variant: BubbleVariant;
  size: BubbleSize;
  tail: boolean;
}

export const BubbleGroupContext = createContext<BubbleGroupContextValue>({});

export const BubbleContext = createContext<BubbleContextValue>({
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
