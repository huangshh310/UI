"use client";

/** Menu：由按钮触发的动作菜单，支持子菜单、复选/单选、分组与快捷键提示。 */
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cn } from "@matt-ui/utils";
import { MenuPersistentProvider, usePersistentMenuState } from "./menu-context.js";
import { Check, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import type {
  MenuActionItem,
  MenuCheckboxItem,
  MenuGroupItem,
  MenuItemNode,
  MenuProps,
  MenuRadioGroupItem,
  MenuSubmenuItem,
} from "./menu.types.js";
import { MENU_MAX_DEPTH } from "./menu.types.js";
import {
  menuGroupLabelVariants,
  menuItemLabelVariants,
  menuItemSlotVariants,
  menuItemVariants,
  menuPopupVariants,
  menuSeparatorVariants,
  menuShortcutVariants,
  menuTriggerVariants,
} from "./menu.variants.js";

const ItemLabel = ({ item }: { item: MenuActionItem | MenuCheckboxItem | MenuSubmenuItem }) => (
  <>
    <span className={menuItemSlotVariants()} aria-hidden={item.icon ? true : undefined}>
      {item.icon}
    </span>
    <span className={menuItemLabelVariants()}>{item.label}</span>
    {item.shortcut && <kbd className={menuShortcutVariants()}>{item.shortcut}</kbd>}
  </>
);

const ActionNode = ({ item }: { item: MenuActionItem }) => (
  <BaseMenu.Item
    disabled={item.disabled}
    onClick={item.onSelect}
    className={menuItemVariants({ destructive: item.destructive })}
  >
    <ItemLabel item={item} />
  </BaseMenu.Item>
);

const CheckboxNode = ({ item }: { item: MenuCheckboxItem }) => {
  // 非受控状态持久化到菜单根，弹层关闭重开后保持勾选
  const [checked, setChecked] = usePersistentMenuState(
    `checkbox:${item.id}`,
    item.checked,
    item.defaultChecked ?? false,
  );

  return (
    <BaseMenu.CheckboxItem
      checked={checked}
      onCheckedChange={(next) => {
        setChecked(next);
        item.onCheckedChange?.(next);
      }}
      disabled={item.disabled}
      className={menuItemVariants({ destructive: item.destructive })}
    >
      <span className={menuItemSlotVariants()}>
        <BaseMenu.CheckboxItemIndicator>
          <Check aria-hidden="true" className="size-3.5 text-primary" strokeWidth={3} />
        </BaseMenu.CheckboxItemIndicator>
      </span>
      <span className={menuItemLabelVariants()}>{item.label}</span>
      {item.shortcut && <kbd className={menuShortcutVariants()}>{item.shortcut}</kbd>}
    </BaseMenu.CheckboxItem>
  );
};

const RadioGroupNode = ({ node }: { node: MenuRadioGroupItem }) => {
  // 非受控单选值持久化到菜单根，弹层关闭重开后保持选择
  const [value, setValue] = usePersistentMenuState(
    `radio:${node.id}`,
    node.value,
    node.defaultValue ?? "",
  );

  return (
    <BaseMenu.RadioGroup
      value={value}
      onValueChange={(next) => {
        setValue(next as string);
        node.onValueChange?.(next as string);
      }}
    >
      {node.label && (
        <BaseMenu.GroupLabel className={menuGroupLabelVariants()}>{node.label}</BaseMenu.GroupLabel>
      )}
      {node.items.map((item) => (
        <BaseMenu.RadioItem
          key={item.id}
          value={item.radioValue}
          disabled={item.disabled}
          className={menuItemVariants({ destructive: item.destructive })}
        >
          <span className={menuItemSlotVariants()}>
            <BaseMenu.RadioItemIndicator>
              <span aria-hidden="true" className="block size-1.5 rounded-full bg-primary" />
            </BaseMenu.RadioItemIndicator>
          </span>
          <span className={menuItemLabelVariants()}>{item.label}</span>
          {item.shortcut && <kbd className={menuShortcutVariants()}>{item.shortcut}</kbd>}
        </BaseMenu.RadioItem>
      ))}
    </BaseMenu.RadioGroup>
  );
};

const GroupNode = ({ node, depth }: { node: MenuGroupItem; depth: number }) => (
  <BaseMenu.Group>
    {node.label && (
      <BaseMenu.GroupLabel className={menuGroupLabelVariants()}>{node.label}</BaseMenu.GroupLabel>
    )}
    <MenuNodes items={node.items} depth={depth} />
  </BaseMenu.Group>
);

const SubmenuNode = ({ item, depth }: { item: MenuSubmenuItem; depth: number }) => {
  if (depth >= MENU_MAX_DEPTH) {
    // 嵌套超深降级渲染为普通项，开发期可从控制台告警发现配置问题
    console.warn(
      `[Menu] 子菜单最多支持 ${MENU_MAX_DEPTH} 层嵌套，「${String(item.label)}」的深层子项已忽略展开。`,
    );
    return (
      <BaseMenu.Item
        disabled={item.disabled}
        className={menuItemVariants({ destructive: item.destructive })}
      >
        <ItemLabel item={item} />
      </BaseMenu.Item>
    );
  }

  return (
    <BaseMenu.SubmenuRoot disabled={item.disabled}>
      <BaseMenu.SubmenuTrigger className={menuItemVariants({ destructive: item.destructive })}>
        <ItemLabel item={item} />
        <ChevronRight aria-hidden="true" className="ms-auto size-3.5 text-muted-foreground" />
      </BaseMenu.SubmenuTrigger>
      <BaseMenu.Portal>
        <BaseMenu.Positioner
          side="right"
          align="start"
          sideOffset={2}
          className="z-(--ui-z-popover)"
        >
          <BaseMenu.Popup data-slot="menu" className={menuPopupVariants()}>
            <MenuNodes items={item.children} depth={depth + 1} />
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.SubmenuRoot>
  );
};

const renderNode = (item: MenuItemNode, depth: number): ReactNode => {
  if (item.type === "separator") {
    return <BaseMenu.Separator key={item.id} className={menuSeparatorVariants()} />;
  }
  if (item.type === "group") {
    return <GroupNode key={item.id} node={item} depth={depth} />;
  }
  if (item.type === "radio-group") {
    return <RadioGroupNode key={item.id} node={item} />;
  }
  if (item.type === "checkbox") {
    return <CheckboxNode key={item.id} item={item} />;
  }
  const children = "children" in item ? item.children : undefined;
  if (item.type === "submenu" || (children && children.length > 0)) {
    return (
      <SubmenuNode
        key={item.id}
        item={{ ...item, type: "submenu", children: children ?? [] }}
        depth={depth}
      />
    );
  }
  return <ActionNode key={item.id} item={item} />;
};

export const MenuNodes = ({ items, depth }: { items: MenuItemNode[]; depth: number }) => (
  <>{items.map((item) => renderNode(item, depth))}</>
);

export const MenuActionItems = ({ items }: { items: MenuItemNode[] }) => (
  <MenuNodes items={items} depth={1} />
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
    <MenuPersistentProvider>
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
              <MenuNodes items={items} depth={1} />
            </BaseMenu.Popup>
          </BaseMenu.Positioner>
        </BaseMenu.Portal>
      </BaseMenu.Root>
    </MenuPersistentProvider>
  );
};
