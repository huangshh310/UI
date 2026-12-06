"use client";

/**
 * DirectionalTooltip：方向感知磨砂提示气泡。
 * 行为由 canonical Tooltip 提供，这里只负责方向动效、反色变体与快捷键标注。
 */
import { Tooltip } from "@base-ui/react/tooltip";
import type {
  DirectionalTooltipProps,
  DirectionalTooltipProviderProps,
} from "./directional-tooltip.types.js";
import {
  directionalTooltipArrowVariants,
  directionalTooltipKbdVariants,
  directionalTooltipPopupVariants,
} from "./directional-tooltip.variants.js";
import { Tooltip as CanonicalTooltip } from "../tooltip/index.js";

export const DirectionalTooltipProvider = ({
  children,
  delay = 220,
  closeDelay = 0,
  timeout = 400,
}: DirectionalTooltipProviderProps) => (
  <Tooltip.Provider delay={delay} closeDelay={closeDelay} timeout={timeout}>
    {children}
  </Tooltip.Provider>
);

export const DirectionalTooltip = ({
  content,
  shortcut,
  children,
  side = "top",
  align = "center",
  variant = "default",
  size = "sm",
  sideOffset = 8,
  delay = 220,
  open,
  onOpenChange,
  showArrow = true,
  className,
}: DirectionalTooltipProps) => (
  <CanonicalTooltip
    trigger={children}
    content={
      <>
        <span>{content}</span>
        {shortcut && <kbd className={directionalTooltipKbdVariants({ variant })}>{shortcut}</kbd>}
      </>
    }
    open={open}
    onOpenChange={onOpenChange}
    side={side}
    align={align}
    sideOffset={sideOffset}
    delay={delay}
    showArrow={showArrow}
    className={cnDirectionalPopup({ variant, size, className })}
    arrowClassName={directionalTooltipArrowVariants({ variant })}
    popupDataAttributes={{ "data-slot": "directional-tooltip", "data-variant": variant }}
  />
);

const cnDirectionalPopup = ({
  variant,
  size,
  className,
}: Pick<DirectionalTooltipProps, "variant" | "size" | "className">) =>
  [directionalTooltipPopupVariants({ variant, size }), className].filter(Boolean).join(" ");
