// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** Menubar：横向组织多个动作菜单的应用菜单条。 */

import { Menu } from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import { Menubar as BaseMenubar } from "@base-ui/react/menubar";
import { cva } from "class-variance-authority";
import { type ReactNode } from "react";

export const menubarVariants = cva(
  "flex w-fit items-center gap-1 rounded-xl border border-solid border-border/70 bg-background p-1 shadow-sm",
  {
    variants: {
      orientation: {
        horizontal: "flex-row",
        vertical: "flex-col items-stretch",
      },
    },
    defaultVariants: { orientation: "horizontal" },
  },
);
/** Menubar 的公开类型定义。 */
export interface MenubarActionItem {
  id: string;
  label: ReactNode;
  shortcut?: string;
  disabled?: boolean;
  destructive?: boolean;
  onSelect?: () => void;
}

export interface MenubarMenu {
  id: string;
  label: string;
  items: MenubarActionItem[];
}

export interface MenubarProps {
  menus: MenubarMenu[];
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
  className?: string;
}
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
