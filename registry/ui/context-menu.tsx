// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** ContextMenu：由右键或长按区域触发的上下文动作菜单，支持图标、勾选态、快捷键与分组分隔线。 */

import { menuItemVariants, menuPopupVariants } from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { Check } from "lucide-react";
import { Fragment, type ReactNode } from "react";

export const CONTEXT_MENU_POSITIONER_CLASS = "z-(--ui-z-popover)";
export const CONTEXT_MENU_SHORTCUT_CLASS = "font-mono text-[11px] text-muted-foreground";
export interface ContextMenuActionItem {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  shortcut?: string;
  checked?: boolean;
  dividerBefore?: boolean;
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
const ContextMenuRow = ({ item }: { item: ContextMenuActionItem }) => (
  <Fragment>
    {item.dividerBefore && <BaseContextMenu.Separator className="my-1 h-px bg-border/80" />}
    <BaseContextMenu.Item
      disabled={item.disabled}
      data-checked={item.checked === undefined ? undefined : String(item.checked)}
      onClick={item.onSelect}
      className={menuItemVariants({ destructive: item.destructive })}
    >
      <span className="inline-flex min-w-0 items-center gap-2">
        {item.checked !== undefined ? (
          <span
            aria-hidden="true"
            className="inline-flex size-3.5 shrink-0 items-center justify-center"
          >
            {item.checked && <Check className="size-3.5 text-info" />}
          </span>
        ) : (
          item.icon && (
            <span
              aria-hidden="true"
              className="inline-flex size-3.5 shrink-0 items-center justify-center"
            >
              {item.icon}
            </span>
          )
        )}
        <span className="truncate">{item.label}</span>
      </span>
      {item.shortcut && <kbd className={CONTEXT_MENU_SHORTCUT_CLASS}>{item.shortcut}</kbd>}
    </BaseContextMenu.Item>
  </Fragment>
);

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
            <ContextMenuRow key={item.id} item={item} />
          ))}
        </BaseContextMenu.Popup>
      </BaseContextMenu.Positioner>
    </BaseContextMenu.Portal>
  </BaseContextMenu.Root>
);
