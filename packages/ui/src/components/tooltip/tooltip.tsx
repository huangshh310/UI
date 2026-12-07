"use client";

/**
 * Tooltip：键盘与悬停可访问的简短上下文提示。
 */
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { cn } from "@matt-ui/utils";
import type { TooltipProps } from "./tooltip.types.js";
import { tooltipArrowVariants, tooltipPopupVariants } from "./tooltip.variants.js";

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
