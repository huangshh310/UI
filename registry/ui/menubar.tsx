// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** Menubar：横向组织多个动作菜单的应用菜单条。 */

import { Menu, type MenuItemNode } from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import { Menubar as BaseMenubar } from "@base-ui/react/menubar";
import { cva } from "class-variance-authority";
import { type CSSProperties, type ReactNode } from "react";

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

export const menubarTriggerVariants = cva(
  "inline-flex h-8 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent px-2.5 font-sans text-sm font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-disabled:cursor-not-allowed data-disabled:opacity-50",
);
export interface MenubarMenu {
  id: string;
  label: ReactNode;
  items: MenuItemNode[];
  /** 禁用单个顶层菜单 */
  disabled?: boolean;
}

export interface MenubarProps {
  /** 顶层菜单配置 */
  menus: MenubarMenu[];
  /** 排布方向 */
  orientation?: "horizontal" | "vertical";
  /** 禁用整条菜单条 */
  disabled?: boolean;
  /** 菜单条的可访问名称 */
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}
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
