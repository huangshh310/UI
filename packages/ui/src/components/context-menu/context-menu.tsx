"use client";

/** ContextMenu：由右键或长按区域触发的上下文动作菜单，支持动态目标解析、子菜单、复选/单选与双表面。 */
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { cn } from "@matt-ui/utils";
import { useMemo, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import {
  MenuPersistentProvider,
  menuEmptyVariants,
  menuHeaderVariants,
  menuPopupVariants,
  menuTitleVariants,
  type MenuSurface,
} from "../menu/index.js";
import { ContextMenuNodes } from "./context-menu-nodes.js";
import type {
  ContextMenuItemNode,
  ContextMenuLabels,
  ContextMenuProps,
} from "./context-menu.types.js";
import { CONTEXT_MENU_POSITIONER_CLASS } from "./context-menu.variants.js";

export const DEFAULT_CONTEXT_MENU_LABELS: ContextMenuLabels = {
  menuAriaLabel: "上下文菜单",
  empty: "暂无可用操作",
};

const isContextMenuKey = (event: KeyboardEvent): boolean =>
  event.key === "ContextMenu" || (event.shiftKey && event.key === "F10");

function nativePopupProps(props: ContextMenuProps) {
  const {
    children: _children,
    items: _items,
    surface: _surface,
    title: _title,
    header: _header,
    empty: _empty,
    labels: _labels,
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    disabled: _disabled,
    className: _className,
    "aria-label": _ariaLabel,
    ...rest
  } = props;
  return rest;
}

function useActiveTarget() {
  const [activeTarget, setActiveTarget] = useState<HTMLElement | null>(null);
  const onContextMenuCapture = (event: MouseEvent) => {
    setActiveTarget(event.target instanceof HTMLElement ? event.target : null);
  };
  const onKeyDownCapture = (event: KeyboardEvent) => {
    if (!isContextMenuKey(event)) return;
    setActiveTarget(event.target instanceof HTMLElement ? event.target : null);
  };
  return { activeTarget, onContextMenuCapture, onKeyDownCapture };
}

const ContextPopupContent = ({
  header,
  title,
  empty,
  items,
  surface,
}: {
  header?: ReactNode;
  title?: ReactNode;
  empty: ReactNode;
  items: ContextMenuItemNode[];
  surface: MenuSurface;
}) => (
  <>
    {header && (
      <div data-slot="context-menu-header" className={menuHeaderVariants()}>
        {header}
      </div>
    )}
    {title && (
      <div data-slot="context-menu-title" className={menuTitleVariants({ surface })}>
        {title}
      </div>
    )}
    {items.length > 0 ? (
      <ContextMenuNodes items={items} depth={1} surface={surface} />
    ) : (
      <div data-slot="context-menu-empty" className={menuEmptyVariants()}>
        {empty}
      </div>
    )}
  </>
);

export const ContextMenu = (props: ContextMenuProps) => {
  const surface = props.surface ?? "default";
  const { activeTarget, onContextMenuCapture, onKeyDownCapture } = useActiveTarget();
  const mergedLabels = useMemo(
    () => ({ ...DEFAULT_CONTEXT_MENU_LABELS, ...props.labels }),
    [props.labels],
  );
  const resolvedItems = typeof props.items === "function" ? props.items(activeTarget) : props.items;
  const resolvedTitle = typeof props.title === "function" ? props.title(activeTarget) : props.title;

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
          onContextMenuCapture={onContextMenuCapture}
          onKeyDownCapture={onKeyDownCapture}
        >
          {props.children}
        </BaseContextMenu.Trigger>
        <BaseContextMenu.Portal>
          <BaseContextMenu.Positioner className={CONTEXT_MENU_POSITIONER_CLASS}>
            <BaseContextMenu.Popup
              {...nativePopupProps(props)}
              aria-label={props["aria-label"] ?? mergedLabels.menuAriaLabel}
              data-slot="context-menu"
              data-surface={surface}
              className={cn(menuPopupVariants({ surface }), props.className)}
            >
              <ContextPopupContent
                header={props.header}
                title={resolvedTitle}
                empty={props.empty ?? mergedLabels.empty}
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
