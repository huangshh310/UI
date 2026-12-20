"use client";

/** ContextMenu 分组与子菜单递归渲染组件。 */
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import {
  MENU_MAX_DEPTH,
  menuGroupLabelVariants,
  menuItemVariants,
  menuPopupVariants,
  menuSeparatorVariants,
  type MenuSurface,
} from "../menu/index.js";
import {
  ContextActionNode,
  ContextCheckboxNode,
  ContextItemBody,
  ContextRadioGroupNode,
  isContextTrailingSurface,
} from "./context-menu-leaf.js";
import type {
  ContextMenuGroupItem,
  ContextMenuItemNode,
  ContextMenuSubmenuItem,
} from "./context-menu.types.js";
import { CONTEXT_MENU_POSITIONER_CLASS } from "./context-menu.variants.js";

const ContextGroupNode = ({
  node,
  depth,
  surface,
}: {
  node: ContextMenuGroupItem;
  depth: number;
  surface: MenuSurface;
}) => (
  <BaseContextMenu.Group data-slot="context-menu-group">
    {node.label && (
      <BaseContextMenu.GroupLabel
        data-slot="context-menu-group-label"
        className={menuGroupLabelVariants({ surface })}
      >
        {node.label}
      </BaseContextMenu.GroupLabel>
    )}
    <ContextMenuNodes items={node.items} depth={depth} surface={surface} />
  </BaseContextMenu.Group>
);

const ContextSubmenuFallback = ({
  item,
  surface,
}: {
  item: ContextMenuSubmenuItem;
  surface: MenuSurface;
}) => (
  <BaseContextMenu.Item
    data-slot="context-menu-item"
    disabled={item.disabled}
    className={menuItemVariants({ surface, destructive: item.destructive })}
  >
    <ContextItemBody item={item} surface={surface} />
  </BaseContextMenu.Item>
);

const ContextSubmenuNode = ({
  item,
  depth,
  surface,
}: {
  item: ContextMenuSubmenuItem;
  depth: number;
  surface: MenuSurface;
}) => {
  if (depth >= MENU_MAX_DEPTH) {
    console.warn(
      `[ContextMenu] 子菜单最多支持 ${MENU_MAX_DEPTH} 层嵌套，「${String(item.label)}」的深层子项已忽略展开。`,
    );
    return <ContextSubmenuFallback item={item} surface={surface} />;
  }
  const trailing = isContextTrailingSurface(surface);
  const triggerClass = menuItemVariants({
    surface,
    destructive: item.destructive,
    rich: Boolean(item.description),
  });
  return (
    <BaseContextMenu.SubmenuRoot disabled={item.disabled}>
      <BaseContextMenu.SubmenuTrigger
        data-slot="context-menu-submenu-trigger"
        className={triggerClass}
      >
        <ContextItemBody item={item} surface={surface} />
        <ChevronRight aria-hidden="true" className="ms-auto size-3.5 text-muted-foreground" />
      </BaseContextMenu.SubmenuTrigger>
      <BaseContextMenu.Portal>
        <BaseContextMenu.Positioner
          side="right"
          align="start"
          sideOffset={trailing ? 4 : 2}
          alignOffset={trailing ? -4 : 0}
          className={CONTEXT_MENU_POSITIONER_CLASS}
        >
          <BaseContextMenu.Popup
            data-slot="context-menu-submenu"
            data-surface={surface}
            className={menuPopupVariants({ surface })}
          >
            <ContextMenuNodes items={item.children} depth={depth + 1} surface={surface} />
          </BaseContextMenu.Popup>
        </BaseContextMenu.Positioner>
      </BaseContextMenu.Portal>
    </BaseContextMenu.SubmenuRoot>
  );
};

const renderContextNode = (
  item: ContextMenuItemNode,
  depth: number,
  surface: MenuSurface,
): ReactNode => {
  if (item.type === "separator") {
    return (
      <BaseContextMenu.Separator
        key={item.id}
        data-slot="context-menu-separator"
        className={menuSeparatorVariants({ surface })}
      />
    );
  }
  if (item.type === "group") {
    return <ContextGroupNode key={item.id} node={item} depth={depth} surface={surface} />;
  }
  if (item.type === "radio-group") {
    return <ContextRadioGroupNode key={item.id} node={item} surface={surface} />;
  }
  if (item.type === "checkbox") {
    return <ContextCheckboxNode key={item.id} item={item} surface={surface} />;
  }
  const children = "children" in item ? item.children : undefined;
  if (item.type === "submenu" || (children && children.length > 0)) {
    return (
      <ContextSubmenuNode
        key={item.id}
        item={{ ...item, type: "submenu", children: children ?? [] }}
        depth={depth}
        surface={surface}
      />
    );
  }
  return <ContextActionNode key={item.id} item={item} surface={surface} />;
};

export const ContextMenuNodes = ({
  items,
  depth,
  surface = "default",
}: {
  items: ContextMenuItemNode[];
  depth: number;
  surface?: MenuSurface;
}) => <>{items.map((item) => renderContextNode(item, depth, surface))}</>;
