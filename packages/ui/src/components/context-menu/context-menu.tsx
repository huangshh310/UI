"use client";

/** ContextMenu：由右键或长按区域触发的上下文动作菜单。 */
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { cn } from "@matt-ui/utils";
import { menuItemVariants, menuPopupVariants } from "../menu/index.js";
import type { ContextMenuProps } from "./context-menu.types.js";
import {
  CONTEXT_MENU_POSITIONER_CLASS,
  CONTEXT_MENU_SHORTCUT_CLASS,
} from "./context-menu.variants.js";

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
      <BaseContextMenu.Positioner className={CONTEXT_MENU_POSITIONER_CLASS}>
        <BaseContextMenu.Popup
          data-slot="context-menu"
          className={cn(menuPopupVariants(), className)}
        >
          {items.map((item) => (
            <BaseContextMenu.Item
              key={item.id}
              disabled={item.disabled}
              onClick={item.onSelect}
              className={menuItemVariants({ destructive: item.destructive })}
            >
              <span>{item.label}</span>
              {item.shortcut && <kbd className={CONTEXT_MENU_SHORTCUT_CLASS}>{item.shortcut}</kbd>}
            </BaseContextMenu.Item>
          ))}
        </BaseContextMenu.Popup>
      </BaseContextMenu.Positioner>
    </BaseContextMenu.Portal>
  </BaseContextMenu.Root>
);
