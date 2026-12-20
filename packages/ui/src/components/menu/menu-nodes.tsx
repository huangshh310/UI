"use client";

/** Menu 树节点渲染组件，拆分出叶子项与嵌套分支以控制单文件体量。 */
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Check, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { usePersistentMenuState } from "./menu-context.js";
import type {
  MenuActionItem,
  MenuCheckboxItem,
  MenuGroupItem,
  MenuItemBase,
  MenuItemNode,
  MenuRadioGroupItem,
  MenuRadioItem,
  MenuSubmenuItem,
  MenuSurface,
} from "./menu.types.js";
import { MENU_MAX_DEPTH } from "./menu.types.js";
import {
  menuGroupLabelVariants,
  menuItemDescriptionVariants,
  menuItemLabelVariants,
  menuItemSlotVariants,
  menuItemVariants,
  menuPopupVariants,
  menuSeparatorVariants,
  menuShortcutVariants,
} from "./menu.variants.js";

const isTrailingIndicatorSurface = (surface: MenuSurface): boolean =>
  surface === "clean" || surface === "classic";

const MenuItemBody = ({ item, surface }: { item: MenuItemBase; surface: MenuSurface }) => {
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

const ActionNode = ({ item, surface }: { item: MenuActionItem; surface: MenuSurface }) => (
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

const CheckboxNode = ({ item, surface }: { item: MenuCheckboxItem; surface: MenuSurface }) => {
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

const RadioGroupNode = ({ node, surface }: { node: MenuRadioGroupItem; surface: MenuSurface }) => {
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

const GroupNode = ({
  node,
  depth,
  surface,
}: {
  node: MenuGroupItem;
  depth: number;
  surface: MenuSurface;
}) => (
  <BaseMenu.Group>
    {node.label && (
      <BaseMenu.GroupLabel className={menuGroupLabelVariants({ surface })}>
        {node.label}
      </BaseMenu.GroupLabel>
    )}
    <MenuNodes items={node.items} depth={depth} surface={surface} />
  </BaseMenu.Group>
);

const SubmenuNode = ({
  item,
  depth,
  surface,
}: {
  item: MenuSubmenuItem;
  depth: number;
  surface: MenuSurface;
}) => {
  if (depth >= MENU_MAX_DEPTH) {
    console.warn(
      `[Menu] 子菜单最多支持 ${MENU_MAX_DEPTH} 层嵌套，「${String(item.label)}」的深层子项已忽略展开。`,
    );
    return (
      <BaseMenu.Item
        disabled={item.disabled}
        className={menuItemVariants({ surface, destructive: item.destructive })}
      >
        <MenuItemBody item={item} surface={surface} />
      </BaseMenu.Item>
    );
  }
  const trailing = isTrailingIndicatorSurface(surface);
  return (
    <BaseMenu.SubmenuRoot disabled={item.disabled}>
      <BaseMenu.SubmenuTrigger
        className={menuItemVariants({
          surface,
          destructive: item.destructive,
          rich: Boolean(item.description),
        })}
      >
        <MenuItemBody item={item} surface={surface} />
        <ChevronRight aria-hidden="true" className="ms-auto size-3.5 text-muted-foreground" />
      </BaseMenu.SubmenuTrigger>
      <BaseMenu.Portal>
        <BaseMenu.Positioner
          side="right"
          align="start"
          sideOffset={trailing ? 4 : 2}
          alignOffset={trailing ? -4 : 0}
          className="z-(--ui-z-popover)"
        >
          <BaseMenu.Popup
            data-slot="menu"
            data-surface={surface}
            className={menuPopupVariants({ surface })}
          >
            <MenuNodes items={item.children} depth={depth + 1} surface={surface} />
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.SubmenuRoot>
  );
};

const renderMenuNode = (item: MenuItemNode, depth: number, surface: MenuSurface): ReactNode => {
  if (item.type === "separator") {
    return <BaseMenu.Separator key={item.id} className={menuSeparatorVariants({ surface })} />;
  }
  if (item.type === "group")
    return <GroupNode key={item.id} node={item} depth={depth} surface={surface} />;
  if (item.type === "radio-group")
    return <RadioGroupNode key={item.id} node={item} surface={surface} />;
  if (item.type === "checkbox") return <CheckboxNode key={item.id} item={item} surface={surface} />;
  const children = "children" in item ? item.children : undefined;
  if (item.type === "submenu" || (children && children.length > 0)) {
    return (
      <SubmenuNode
        key={item.id}
        item={{ ...item, type: "submenu", children: children ?? [] }}
        depth={depth}
        surface={surface}
      />
    );
  }
  return <ActionNode key={item.id} item={item} surface={surface} />;
};

export const MenuNodes = ({
  items,
  depth,
  surface = "default",
}: {
  items: MenuItemNode[];
  depth: number;
  surface?: MenuSurface;
}) => <>{items.map((item) => renderMenuNode(item, depth, surface))}</>;

export const MenuActionItems = ({
  items,
  surface = "default",
}: {
  items: MenuItemNode[];
  surface?: MenuSurface;
}) => <MenuNodes items={items} depth={1} surface={surface} />;
