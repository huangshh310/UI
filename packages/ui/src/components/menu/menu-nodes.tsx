"use client";

import { Menu as BaseMenu } from "@base-ui/react/menu";
import { ChevronRight } from "lucide-react";
import { type ReactNode, useEffect } from "react";
import {
  ActionNode,
  CheckboxNode,
  isTrailingIndicatorSurface,
  MenuItemBody,
  RadioGroupNode,
} from "./menu-leaf-nodes.js";
import type { MenuGroupItem, MenuItemNode, MenuSubmenuItem, MenuSurface } from "./menu.types.js";
import { MENU_MAX_DEPTH } from "./menu.types.js";
import {
  menuGroupLabelVariants,
  menuItemVariants,
  menuPopupVariants,
  menuSeparatorVariants,
} from "./menu.variants.js";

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

const SubmenuPopup = ({
  items,
  depth,
  surface,
}: {
  items: MenuItemNode[];
  depth: number;
  surface: MenuSurface;
}) => {
  const trailing = isTrailingIndicatorSurface(surface);
  return (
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
          <MenuNodes items={items} depth={depth} surface={surface} />
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
};

const SubmenuNode = ({
  item,
  depth,
  surface,
}: {
  item: MenuSubmenuItem;
  depth: number;
  surface: MenuSurface;
}) => {
  const overflow = depth >= MENU_MAX_DEPTH;
  // 告警放在副作用中，避免每次渲染重复输出
  useEffect(() => {
    if (!overflow) return;
    console.warn(
      `[Menu] Submenus support at most ${MENU_MAX_DEPTH} levels; children of item "${item.id}" are not expanded.`,
    );
  }, [overflow, item.id]);
  if (overflow) {
    return (
      <BaseMenu.Item
        disabled={item.disabled}
        className={menuItemVariants({ surface, destructive: item.destructive })}
      >
        <MenuItemBody item={item} surface={surface} />
      </BaseMenu.Item>
    );
  }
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
      <SubmenuPopup items={item.children} depth={depth + 1} surface={surface} />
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
