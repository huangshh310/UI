// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** ContextMenu：由右键或长按区域触发的上下文动作菜单。 */

import { menuItemVariants, menuPopupVariants } from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { type ReactNode } from "react";

export const CONTEXT_MENU_POSITIONER_CLASS = "z-(--ui-z-popover)";
export const CONTEXT_MENU_SHORTCUT_CLASS = "font-mono text-[11px] text-muted-foreground";
export interface ContextMenuActionItem {
  id: string;
  label: ReactNode;
  shortcut?: string;
  disabled?: boolean;
  destructive?: boolean;
  onSelect?: () => void;
}

export interface ContextMenuProps {
  children: ReactNode;
  items: ContextMenuActionItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  className?: string;
}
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
