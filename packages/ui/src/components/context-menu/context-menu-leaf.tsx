"use client";

/** ContextMenu 叶子节点渲染组件（动作、复选、单选）。 */
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { Check } from "lucide-react";
import { Fragment } from "react";
import {
  menuGroupLabelVariants,
  menuItemDescriptionVariants,
  menuItemLabelVariants,
  menuItemSlotVariants,
  menuItemVariants,
  menuSeparatorVariants,
  menuShortcutVariants,
  usePersistentMenuState,
  type MenuSurface,
} from "../menu/index.js";
import type {
  ContextMenuActionItem,
  ContextMenuCheckboxItem,
  ContextMenuItemBase,
  ContextMenuRadioGroupItem,
  ContextMenuRadioItem,
} from "./context-menu.types.js";
import { CONTEXT_MENU_SHORTCUT_CLASS } from "./context-menu.variants.js";

export const isContextTrailingSurface = (surface: MenuSurface): boolean =>
  surface === "clean" || surface === "classic";

const shortcutClassFor = (surface: MenuSurface): string =>
  surface === "default" ? CONTEXT_MENU_SHORTCUT_CLASS : menuShortcutVariants({ surface });

export const ContextItemBody = ({
  item,
  surface,
}: {
  item: ContextMenuItemBase;
  surface: MenuSurface;
}) => {
  const hasDescription = Boolean(item.description);
  return (
    <>
      {item.icon && (
        <span
          className={menuItemSlotVariants({ destructive: item.destructive, rich: hasDescription })}
          aria-hidden="true"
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
      {item.shortcut && <kbd className={shortcutClassFor(surface)}>{item.shortcut}</kbd>}
    </>
  );
};

const LegacyCheckedActionNode = ({
  item,
  surface,
}: {
  item: ContextMenuActionItem;
  surface: MenuSurface;
}) => (
  <Fragment>
    {item.dividerBefore && (
      <BaseContextMenu.Separator
        data-slot="context-menu-separator"
        className={menuSeparatorVariants({ surface })}
      />
    )}
    <BaseContextMenu.Item
      data-slot="context-menu-item"
      disabled={item.disabled}
      closeOnClick={item.keepOpen ? false : undefined}
      data-checked={String(item.checked)}
      onClick={item.onSelect}
      className={menuItemVariants({
        surface,
        destructive: item.destructive,
        rich: Boolean(item.description),
      })}
    >
      <span className="inline-flex min-w-0 flex-1 items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-flex size-3.5 shrink-0 items-center justify-center"
        >
          {item.checked && <Check className="size-3.5 text-info" />}
        </span>
        <span className="truncate">{item.label}</span>
      </span>
      {item.shortcut && <kbd className={shortcutClassFor(surface)}>{item.shortcut}</kbd>}
    </BaseContextMenu.Item>
  </Fragment>
);

export const ContextActionNode = ({
  item,
  surface,
}: {
  item: ContextMenuActionItem;
  surface: MenuSurface;
}) => {
  if (item.checked !== undefined) {
    return <LegacyCheckedActionNode item={item} surface={surface} />;
  }
  return (
    <Fragment>
      {item.dividerBefore && (
        <BaseContextMenu.Separator
          data-slot="context-menu-separator"
          className={menuSeparatorVariants({ surface })}
        />
      )}
      <BaseContextMenu.Item
        data-slot="context-menu-item"
        disabled={item.disabled}
        closeOnClick={item.keepOpen ? false : undefined}
        onClick={item.onSelect}
        className={menuItemVariants({
          surface,
          destructive: item.destructive,
          rich: Boolean(item.description),
        })}
      >
        <ContextItemBody item={item} surface={surface} />
      </BaseContextMenu.Item>
    </Fragment>
  );
};

const ContextCheckboxBody = ({
  item,
  surface,
}: {
  item: ContextMenuCheckboxItem;
  surface: MenuSurface;
}) => {
  if (isContextTrailingSurface(surface)) {
    return (
      <>
        <ContextItemBody item={item} surface={surface} />
        <span className="ms-auto flex size-4 shrink-0 items-center justify-center ps-2">
          <BaseContextMenu.CheckboxItemIndicator>
            <Check aria-hidden="true" className="size-3.5 text-foreground" strokeWidth={2.5} />
          </BaseContextMenu.CheckboxItemIndicator>
        </span>
      </>
    );
  }
  return (
    <>
      <span className={menuItemSlotVariants({ rich: Boolean(item.description) })}>
        <BaseContextMenu.CheckboxItemIndicator>
          <Check aria-hidden="true" className="size-3.5 text-primary" strokeWidth={3} />
        </BaseContextMenu.CheckboxItemIndicator>
      </span>
      <span className={menuItemLabelVariants()}>{item.label}</span>
      {item.shortcut && <kbd className={menuShortcutVariants({ surface })}>{item.shortcut}</kbd>}
    </>
  );
};

export const ContextCheckboxNode = ({
  item,
  surface,
}: {
  item: ContextMenuCheckboxItem;
  surface: MenuSurface;
}) => {
  const [checked, setChecked] = usePersistentMenuState(
    `ctx-checkbox:${item.id}`,
    item.checked,
    item.defaultChecked ?? false,
  );
  return (
    <BaseContextMenu.CheckboxItem
      data-slot="context-menu-checkbox-item"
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
      <ContextCheckboxBody item={item} surface={surface} />
    </BaseContextMenu.CheckboxItem>
  );
};

const ContextRadioBody = ({
  item,
  surface,
}: {
  item: ContextMenuRadioItem;
  surface: MenuSurface;
}) => {
  if (isContextTrailingSurface(surface)) {
    return (
      <>
        <ContextItemBody item={item} surface={surface} />
        <span className="ms-auto flex size-4 shrink-0 items-center justify-center ps-2">
          <BaseContextMenu.RadioItemIndicator>
            <Check aria-hidden="true" className="size-3.5 text-foreground" strokeWidth={2.5} />
          </BaseContextMenu.RadioItemIndicator>
        </span>
      </>
    );
  }
  return (
    <>
      <span className={menuItemSlotVariants({ rich: Boolean(item.description) })}>
        <BaseContextMenu.RadioItemIndicator>
          <span aria-hidden="true" className="block size-1.5 rounded-full bg-primary" />
        </BaseContextMenu.RadioItemIndicator>
      </span>
      <span className={menuItemLabelVariants()}>{item.label}</span>
      {item.shortcut && <kbd className={menuShortcutVariants({ surface })}>{item.shortcut}</kbd>}
    </>
  );
};

export const ContextRadioGroupNode = ({
  node,
  surface,
}: {
  node: ContextMenuRadioGroupItem;
  surface: MenuSurface;
}) => {
  const [value, setValue] = usePersistentMenuState(
    `ctx-radio:${node.id}`,
    node.value,
    node.defaultValue ?? "",
  );
  return (
    <BaseContextMenu.RadioGroup
      data-slot="context-menu-radio-group"
      value={value}
      onValueChange={(next) => {
        setValue(next as string);
        node.onValueChange?.(next as string);
      }}
    >
      {node.label && (
        <BaseContextMenu.GroupLabel
          data-slot="context-menu-group-label"
          className={menuGroupLabelVariants({ surface })}
        >
          {node.label}
        </BaseContextMenu.GroupLabel>
      )}
      {node.items.map((item) => (
        <BaseContextMenu.RadioItem
          key={item.id}
          data-slot="context-menu-radio-item"
          value={item.radioValue}
          closeOnClick={node.closeOnClick}
          disabled={item.disabled}
          className={menuItemVariants({
            surface,
            destructive: item.destructive,
            rich: Boolean(item.description),
          })}
        >
          <ContextRadioBody item={item} surface={surface} />
        </BaseContextMenu.RadioItem>
      ))}
    </BaseContextMenu.RadioGroup>
  );
};
