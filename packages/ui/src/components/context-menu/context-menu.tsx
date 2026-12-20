"use client";

/** ContextMenu：由右键或长按区域触发的上下文动作菜单，支持动态目标解析、子菜单、复选/单选与双表面。 */
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { cn } from "@matt-ui/utils";
import { useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import {
  MenuPersistentProvider,
  menuEmptyVariants,
  menuHeaderVariants,
  menuPopupVariants,
  menuTitleVariants,
  type MenuSurface,
} from "../menu/index.js";
import { ContextMenuNodes } from "./context-menu-nodes.js";
import type { ContextMenuItemNode, ContextMenuProps } from "./context-menu.types.js";
import { CONTEXT_MENU_POSITIONER_CLASS } from "./context-menu.variants.js";

const isContextMenuKey = (event: KeyboardEvent): boolean =>
  event.key === "ContextMenu" || (event.shiftKey && event.key === "F10");

const ContextPopupContent = ({
  header,
  title,
  empty,
  items,
  surface,
}: {
  header?: ReactNode;
  title?: ReactNode;
  empty?: ReactNode;
  items: ContextMenuItemNode[];
  surface: MenuSurface;
}) => (
  <>
    {header && <div className={menuHeaderVariants()}>{header}</div>}
    {title && <div className={menuTitleVariants({ surface })}>{title}</div>}
    {items.length > 0 ? (
      <ContextMenuNodes items={items} depth={1} surface={surface} />
    ) : (
      empty && <div className={menuEmptyVariants()}>{empty}</div>
    )}
  </>
);

export const ContextMenu = (props: ContextMenuProps) => {
  const { children, items, surface = "default", title } = props;
  const [activeTarget, setActiveTarget] = useState<HTMLElement | null>(null);

  const captureMouseTarget = (event: MouseEvent) => {
    setActiveTarget(event.target instanceof HTMLElement ? event.target : null);
  };
  const captureKeyboardTarget = (event: KeyboardEvent) => {
    if (!isContextMenuKey(event)) return;
    setActiveTarget(event.target instanceof HTMLElement ? event.target : null);
  };

  const resolvedItems = typeof items === "function" ? items(activeTarget) : items;
  const resolvedTitle = typeof title === "function" ? title(activeTarget) : title;

  return (
    <MenuPersistentProvider>
      <BaseContextMenu.Root
        open={props.open}
        defaultOpen={props.defaultOpen}
        onOpenChange={(next) => props.onOpenChange?.(next)}
        disabled={props.disabled}
      >
        <BaseContextMenu.Trigger
          data-slot="context-menu-trigger"
          onContextMenuCapture={captureMouseTarget}
          onKeyDownCapture={captureKeyboardTarget}
        >
          {children}
        </BaseContextMenu.Trigger>
        <BaseContextMenu.Portal>
          <BaseContextMenu.Positioner className={CONTEXT_MENU_POSITIONER_CLASS}>
            <BaseContextMenu.Popup
              data-slot="context-menu"
              data-surface={surface}
              className={cn(menuPopupVariants({ surface }), props.className)}
            >
              <ContextPopupContent
                header={props.header}
                title={resolvedTitle}
                empty={props.empty}
                items={resolvedItems}
                surface={surface}
              />
            </BaseContextMenu.Popup>
          </BaseContextMenu.Positioner>
        </BaseContextMenu.Portal>
      </BaseContextMenu.Root>
    </MenuPersistentProvider>
  );
};
