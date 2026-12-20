"use client";

/** Menu：由按钮触发的动作菜单，支持子菜单、复选/单选、分组、双表面、标题栏与自定义头部。 */
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cn } from "@matt-ui/utils";
import type { ReactNode } from "react";
import { MenuPersistentProvider } from "./menu-context.js";
import { MenuNodes } from "./menu-nodes.js";
import type { MenuItemNode, MenuProps, MenuSurface } from "./menu.types.js";
import {
  menuEmptyVariants,
  menuHeaderVariants,
  menuPopupVariants,
  menuTitleVariants,
  menuTriggerVariants,
} from "./menu.variants.js";

export { MenuActionItems, MenuNodes } from "./menu-nodes.js";

const MenuPopupContent = ({
  header,
  title,
  empty,
  items,
  surface,
}: {
  header?: ReactNode;
  title?: ReactNode;
  empty?: ReactNode;
  items: MenuItemNode[];
  surface: MenuSurface;
}) => (
  <>
    {header && <div className={menuHeaderVariants()}>{header}</div>}
    {title && <div className={menuTitleVariants({ surface })}>{title}</div>}
    {items.length > 0 ? (
      <MenuNodes items={items} depth={1} surface={surface} />
    ) : (
      empty && <div className={menuEmptyVariants()}>{empty}</div>
    )}
  </>
);

export const Menu = (props: MenuProps) => {
  const surface = props.surface ?? "default";
  const triggerElement = props.trigger ?? (
    <button type="button" className={menuTriggerVariants()}>
      {props.triggerLabel ?? "打开菜单"}
    </button>
  );

  return (
    <MenuPersistentProvider>
      <BaseMenu.Root
        open={props.open}
        defaultOpen={props.defaultOpen}
        onOpenChange={(next) => props.onOpenChange?.(next)}
        disabled={props.disabled}
      >
        <BaseMenu.Trigger render={triggerElement} />
        <BaseMenu.Portal>
          <BaseMenu.Positioner
            side={props.side ?? "bottom"}
            align={props.align ?? "start"}
            sideOffset={props.sideOffset ?? 6}
            alignOffset={props.alignOffset ?? 0}
            className="z-(--ui-z-popover)"
          >
            <BaseMenu.Popup
              data-slot="menu"
              data-surface={surface}
              className={cn(menuPopupVariants({ surface }), props.className)}
            >
              <MenuPopupContent
                header={props.header}
                title={props.title}
                empty={props.empty}
                items={props.items}
                surface={surface}
              />
            </BaseMenu.Popup>
          </BaseMenu.Positioner>
        </BaseMenu.Portal>
      </BaseMenu.Root>
    </MenuPersistentProvider>
  );
};
