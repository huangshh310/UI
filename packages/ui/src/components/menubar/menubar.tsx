"use client";

/** Menubar：横向组织多个动作菜单的应用菜单条。 */
import { Menubar as BaseMenubar } from "@base-ui/react/menubar";
import { cn } from "@matt-ui/utils";
import { Menu } from "../menu/index.js";
import type { MenubarProps } from "./menubar.types.js";
import { menubarVariants } from "./menubar.variants.js";

const triggerClass =
  "inline-flex h-8 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent px-2.5 font-sans text-sm font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50";

export const Menubar = ({
  menus,
  orientation = "horizontal",
  disabled,
  className,
}: MenubarProps) => (
  <BaseMenubar
    orientation={orientation}
    disabled={disabled}
    data-slot="menubar"
    className={cn(menubarVariants({ orientation }), className)}
  >
    {menus.map((menu) => (
      <Menu
        key={menu.id}
        items={menu.items}
        trigger={
          <button type="button" className={triggerClass}>
            {menu.label}
          </button>
        }
      />
    ))}
  </BaseMenubar>
);
