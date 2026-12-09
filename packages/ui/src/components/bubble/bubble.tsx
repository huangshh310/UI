"use client";

/**
 * Bubble 与 BubbleGroup：触感雕塑风对话气泡原语。
 *
 * 支持同一发送者连发气泡的有机圆角自动收紧衔接、可选底角微尾标、
 * signal / paper / glass / tinted / outlined / destructive / ghost 七种表面材质，
 * 以及半嵌在气泡底边的悬浮表情贴纸反应栏与快捷回复气泡。
 */
import { cn } from "@matt-ui/utils";
import { useContext, useMemo } from "react";
import { BubbleContext, BubbleGroupContext } from "./bubble-parts.js";
import type { BubbleGroupProps, BubbleProps } from "./bubble.types.js";
import { bubbleGroupVariants, bubbleRootVariants } from "./bubble.variants.js";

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
