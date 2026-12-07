"use client";

/** Menu：由按钮触发的动作菜单，支持键盘漫游、禁用与破坏性动作。 */
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cn } from "@matt-ui/utils";
import type { MenuActionItem, MenuProps } from "./menu.types.js";
import { menuItemVariants, menuPopupVariants, menuTriggerVariants } from "./menu.variants.js";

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
