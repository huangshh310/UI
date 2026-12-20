"use client";

/** Menubar：横向组织多个动作菜单的应用菜单条。 */
import { Menubar as BaseMenubar } from "@base-ui/react/menubar";
import { cn } from "@matt-ui/utils";
import { Menu } from "../menu/index.js";
import type { MenubarProps } from "./menubar.types.js";
import { menubarTriggerVariants, menubarVariants } from "./menubar.variants.js";

export const Menubar = ({
  menus,
  orientation = "horizontal",
  disabled,
  "aria-label": ariaLabel,
  className,
  style,
}: MenubarProps) => (
  <BaseMenubar
    orientation={orientation}
    disabled={disabled}
    aria-label={ariaLabel}
    data-slot="menubar"
    className={cn(menubarVariants({ orientation }), className)}
    style={style}
  >
    {menus.map((menu) => (
      <Menu
        key={menu.id}
        items={menu.items}
        disabled={menu.disabled}
        trigger={
          <button type="button" data-slot="menubar-trigger" className={menubarTriggerVariants()}>
            {menu.label}
          </button>
        }
      />
    ))}
  </BaseMenubar>
);
