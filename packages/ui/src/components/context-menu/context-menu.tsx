"use client";

/** ContextMenu：由右键或长按区域触发的上下文动作菜单。 */
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { cn } from "@matt-ui/utils";
import { MenuActionItems, menuPopupVariants } from "../menu/index.js";
import type { ContextMenuProps } from "./context-menu.types.js";

export const ContextMenu = ({
  children,
  items,
  open,
  defaultOpen,
  onOpenChange,
  disabled,
  className,
}: ContextMenuProps) => (
  <BaseContextMenu.Root
    open={open}
    defaultOpen={defaultOpen}
    onOpenChange={(next) => onOpenChange?.(next)}
    disabled={disabled}
  >
    <BaseContextMenu.Trigger data-slot="context-menu-trigger">{children}</BaseContextMenu.Trigger>
    <BaseContextMenu.Portal>
      <BaseContextMenu.Positioner className="z-50">
        <BaseContextMenu.Popup
          data-slot="context-menu"
          className={cn(menuPopupVariants(), className)}
        >
          <MenuActionItems items={items} />
        </BaseContextMenu.Popup>
      </BaseContextMenu.Positioner>
    </BaseContextMenu.Portal>
  </BaseContextMenu.Root>
);
