"use client";

import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Check } from "lucide-react";
import { usePersistentMenuState } from "./menu-context.js";
import type {
  MenuActionItem,
  MenuCheckboxItem,
  MenuItemBase,
  MenuRadioGroupItem,
  MenuRadioItem,
  MenuSurface,
} from "./menu.types.js";
import {
  menuGroupLabelVariants,
  menuItemDescriptionVariants,
  menuItemLabelVariants,
  menuItemSlotVariants,
  menuItemVariants,
  menuShortcutVariants,
} from "./menu.variants.js";

export const isTrailingIndicatorSurface = (surface: MenuSurface): boolean =>
  surface === "clean" || surface === "classic";

export const MenuItemBody = ({ item, surface }: { item: MenuItemBase; surface: MenuSurface }) => {
  const hasDescription = Boolean(item.description);
  const showLeadingSlot = surface === "default" || Boolean(item.icon);

  return (
    <>
      {showLeadingSlot && (
        <span
          className={menuItemSlotVariants({ destructive: item.destructive, rich: hasDescription })}
          aria-hidden={item.icon ? true : undefined}
        >
          {item.icon}
        </span>
      )}
      {hasDescription ? (
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{item.label}</span>
          <span className={menuItemDescriptionVariants()}>{item.description}</span>
        </span>
      ) : (
        <span className={menuItemLabelVariants()}>{item.label}</span>
      )}
      {item.shortcut && <kbd className={menuShortcutVariants({ surface })}>{item.shortcut}</kbd>}
    </>
  );
};

export const ActionNode = ({ item, surface }: { item: MenuActionItem; surface: MenuSurface }) => (
  <BaseMenu.Item
    disabled={item.disabled}
    closeOnClick={item.keepOpen ? false : undefined}
    onClick={item.onSelect}
    className={menuItemVariants({
      surface,
      destructive: item.destructive,
      rich: Boolean(item.description),
    })}
  >
    <MenuItemBody item={item} surface={surface} />
  </BaseMenu.Item>
);

const CheckboxIndicatorBody = ({
  item,
  surface,
}: {
  item: MenuCheckboxItem;
  surface: MenuSurface;
}) => {
  if (isTrailingIndicatorSurface(surface)) {
    return (
      <>
        <MenuItemBody item={item} surface={surface} />
        <span className="ms-auto flex size-4 shrink-0 items-center justify-center ps-2">
          <BaseMenu.CheckboxItemIndicator>
            <Check aria-hidden="true" className="size-3.5 text-foreground" strokeWidth={2.5} />
          </BaseMenu.CheckboxItemIndicator>
        </span>
      </>
    );
  }
  return (
    <>
      <span className={menuItemSlotVariants({ rich: Boolean(item.description) })}>
        <BaseMenu.CheckboxItemIndicator>
          <Check aria-hidden="true" className="size-3.5 text-primary" strokeWidth={3} />
        </BaseMenu.CheckboxItemIndicator>
      </span>
      <span className={menuItemLabelVariants()}>{item.label}</span>
      {item.shortcut && <kbd className={menuShortcutVariants({ surface })}>{item.shortcut}</kbd>}
    </>
  );
};

export const CheckboxNode = ({
  item,
  surface,
}: {
  item: MenuCheckboxItem;
  surface: MenuSurface;
}) => {
  const [checked, setChecked] = usePersistentMenuState(
    `checkbox:${item.id}`,
    item.checked,
    item.defaultChecked ?? false,
  );
  return (
    <BaseMenu.CheckboxItem
      checked={checked}
      closeOnClick={item.keepOpen === false}
      onCheckedChange={(next) => {
        setChecked(next);
        item.onCheckedChange?.(next);
      }}
      disabled={item.disabled}
      className={menuItemVariants({
        surface,
        destructive: item.destructive,
        rich: Boolean(item.description),
      })}
    >
      <CheckboxIndicatorBody item={item} surface={surface} />
    </BaseMenu.CheckboxItem>
  );
};

const RadioIndicatorBody = ({ item, surface }: { item: MenuRadioItem; surface: MenuSurface }) => {
  if (isTrailingIndicatorSurface(surface)) {
    return (
      <>
        <MenuItemBody item={item} surface={surface} />
        <span className="ms-auto flex size-4 shrink-0 items-center justify-center ps-2">
          <BaseMenu.RadioItemIndicator>
            <Check aria-hidden="true" className="size-3.5 text-foreground" strokeWidth={2.5} />
          </BaseMenu.RadioItemIndicator>
        </span>
      </>
    );
  }
  return (
    <>
      <span className={menuItemSlotVariants({ rich: Boolean(item.description) })}>
        <BaseMenu.RadioItemIndicator>
          <span aria-hidden="true" className="block size-1.5 rounded-full bg-primary" />
        </BaseMenu.RadioItemIndicator>
      </span>
      <span className={menuItemLabelVariants()}>{item.label}</span>
      {item.shortcut && <kbd className={menuShortcutVariants({ surface })}>{item.shortcut}</kbd>}
    </>
  );
};

export const RadioGroupNode = ({
  node,
  surface,
}: {
  node: MenuRadioGroupItem;
  surface: MenuSurface;
}) => {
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
        <BaseMenu.GroupLabel className={menuGroupLabelVariants({ surface })}>
          {node.label}
        </BaseMenu.GroupLabel>
      )}
      {node.items.map((item) => (
        <BaseMenu.RadioItem
          key={item.id}
          value={item.radioValue}
          closeOnClick={node.closeOnClick}
          disabled={item.disabled}
          className={menuItemVariants({
            surface,
            destructive: item.destructive,
            rich: Boolean(item.description),
          })}
        >
          <RadioIndicatorBody item={item} surface={surface} />
        </BaseMenu.RadioItem>
      ))}
    </BaseMenu.RadioGroup>
  );
};
