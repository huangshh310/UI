// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** Menu：由按钮触发的动作菜单，支持键盘漫游、禁用与破坏性动作。 */

import { cn } from "@/lib/utils";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cva } from "class-variance-authority";
import { type ReactElement, type ReactNode } from "react";

export const menuPopupVariants = cva(
  "min-w-44 rounded-xl border border-solid border-border/80 bg-popover p-1 text-popover-foreground shadow-[0_14px_36px_-12px_rgba(0,0,0,0.18)] outline-none backdrop-blur-xl transition-[opacity,transform] duration-(--ui-duration-fast) data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none dark:border-white/10 dark:shadow-[0_20px_44px_-14px_rgba(0,0,0,0.72)]",
);

export const menuTriggerVariants = cva(
  "inline-flex h-9 items-center justify-center rounded-lg border border-solid border-border/70 bg-background px-3 text-sm font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
);

export const menuItemVariants = cva(
  "flex min-h-8 cursor-default select-none items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm text-foreground outline-none data-highlighted:bg-accent data-disabled:pointer-events-none data-disabled:opacity-50",
  {
    variants: {
      destructive: {
        true: "text-destructive data-highlighted:bg-destructive/10",
        false: "",
      },
    },
    defaultVariants: { destructive: false },
  },
);
export interface MenuActionItem {
  id: string;
  label: ReactNode;
  shortcut?: string;
  disabled?: boolean;
  destructive?: boolean;
  onSelect?: () => void;
}

export interface MenuProps {
  trigger?: ReactElement;
  triggerLabel?: ReactNode;
  items: MenuActionItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  disabled?: boolean;
  className?: string;
}
export const MenuActionItems = ({ items }: { items: MenuActionItem[] }) => (
  <>
    {items.map((item) => (
      <BaseMenu.Item
        key={item.id}
        disabled={item.disabled}
        onClick={item.onSelect}
        className={menuItemVariants({ destructive: item.destructive })}
      >
        <span>{item.label}</span>
        {item.shortcut && (
          <kbd className="font-mono text-[11px] text-muted-foreground">{item.shortcut}</kbd>
        )}
      </BaseMenu.Item>
    ))}
  </>
);

export const Menu = ({
  trigger,
  triggerLabel = "打开菜单",
  items,
  open,
  defaultOpen,
  onOpenChange,
  side = "bottom",
  align = "start",
  disabled,
  className,
}: MenuProps) => {
  const triggerElement = trigger ?? (
    <button type="button" className={menuTriggerVariants()}>
      {triggerLabel}
    </button>
  );

  return (
    <BaseMenu.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(next) => onOpenChange?.(next)}
      disabled={disabled}
    >
      <BaseMenu.Trigger render={triggerElement} />
      <BaseMenu.Portal>
        <BaseMenu.Positioner
          side={side}
          align={align}
          sideOffset={6}
          className="z-(--ui-z-popover)"
        >
          <BaseMenu.Popup data-slot="menu" className={cn(menuPopupVariants(), className)}>
            <MenuActionItems items={items} />
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
};
