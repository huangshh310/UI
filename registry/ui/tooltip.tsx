// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Tooltip：键盘与悬停可访问的简短上下文提示。
 */

import { cn } from "@/lib/utils";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { cva } from "class-variance-authority";
import { type ReactElement, type ReactNode } from "react";

export const tooltipPopupVariants = cva(
  "max-w-64 rounded-lg border border-solid border-border/70 bg-popover px-2.5 py-1.5 text-xs leading-relaxed text-popover-foreground shadow-lg outline-none backdrop-blur-md",
);

export const tooltipArrowVariants = cva("fill-popover stroke-border/70");
export interface TooltipProps {
  trigger?: ReactElement;
  content: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  delay?: number;
  showArrow?: boolean;
  className?: string;
  /** 自定义箭头类名，供视觉变体包装使用 */
  arrowClassName?: string;
  /** 追加到弹层的 data 属性，供视觉变体包装使用 */
  popupDataAttributes?: Record<string, string | undefined>;
}
export const Tooltip = ({
  trigger,
  content,
  open,
  defaultOpen,
  onOpenChange,
  side = "top",
  align = "center",
  sideOffset = 6,
  delay = 220,
  showArrow = true,
  className,
  arrowClassName,
  popupDataAttributes,
}: TooltipProps) => (
  <BaseTooltip.Root
    open={open}
    defaultOpen={defaultOpen}
    onOpenChange={(next) => onOpenChange?.(next)}
  >
    {trigger && <BaseTooltip.Trigger delay={delay} render={trigger} />}
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="z-(--ui-z-tooltip)"
      >
        <BaseTooltip.Popup
          data-slot="tooltip"
          {...popupDataAttributes}
          className={cn(tooltipPopupVariants(), className)}
        >
          {showArrow && (
            <BaseTooltip.Arrow className={cn(tooltipArrowVariants(), arrowClassName)} />
          )}
          {content}
        </BaseTooltip.Popup>
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  </BaseTooltip.Root>
);
