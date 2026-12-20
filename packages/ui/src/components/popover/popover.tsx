"use client";

/**
 * Popover：锚定到触发元素的轻量内容弹层。
 *
 * 底层浮层原语 提供定位、焦点管理、Escape 关闭和外部交互关闭；
 * 这里只提供统一表面、标题/说明与高层 Props 组合。
 */
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import type { PopoverProps } from "./popover.types.js";
import {
  POPOVER_DESCRIPTION_CLASS,
  POPOVER_POPUP_CLASS,
  POPOVER_POSITIONER_CLASS,
  POPOVER_TITLE_CLASS,
} from "./popover.variants.js";

export const Popover = ({
  trigger,
  label,
  description,
  children,
  side = "bottom",
  align = "center",
  sideOffset = 6,
  className,
  style,
  open,
  defaultOpen,
  onOpenChange,
}: PopoverProps) => (
  <BasePopover.Root
    open={open}
    defaultOpen={defaultOpen}
    onOpenChange={(next) => onOpenChange?.(next)}
  >
    {trigger && <BasePopover.Trigger render={trigger} />}
    <BasePopover.Portal>
      <BasePopover.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        className={POPOVER_POSITIONER_CLASS}
      >
        <BasePopover.Popup
          data-slot="popover"
          className={cn(POPOVER_POPUP_CLASS, className)}
          style={style}
        >
          {label && <BasePopover.Title className={POPOVER_TITLE_CLASS}>{label}</BasePopover.Title>}
          {description && (
            <BasePopover.Description className={POPOVER_DESCRIPTION_CLASS}>
              {description}
            </BasePopover.Description>
          )}
          {children}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  </BasePopover.Root>
);
