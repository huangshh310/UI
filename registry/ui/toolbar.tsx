// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** Toolbar：把相关命令按钮组织为一个可键盘漫游的工具条。 */

import { cn } from "@/lib/utils";
import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { cva } from "class-variance-authority";
import { type ReactNode } from "react";

export const toolbarVariants = cva(
  "inline-flex w-fit items-center gap-1 rounded-xl border border-solid border-border/70 bg-background p-1 shadow-sm",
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

export const toolbarButtonVariants = cva(
  "inline-flex h-8 min-w-8 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent px-2 font-sans text-sm font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
);
export interface ToolbarButtonItem {
  id: string;
  label: ReactNode;
  ariaLabel?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export interface ToolbarProps {
  groups: ToolbarButtonItem[][];
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
  loopFocus?: boolean;
  className?: string;
}
export const Toolbar = ({
  groups,
  orientation = "horizontal",
  disabled,
  loopFocus = true,
  className,
}: ToolbarProps) => (
  <BaseToolbar.Root
    orientation={orientation}
    disabled={disabled}
    loopFocus={loopFocus}
    data-slot="toolbar"
    className={cn(toolbarVariants({ orientation }), className)}
  >
    {groups.map((items, groupIndex) => (
      <div key={groupIndex} className="contents">
        {groupIndex > 0 && (
          <BaseToolbar.Separator className="bg-border data-[orientation=vertical]:mx-1 data-[orientation=vertical]:w-px data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px" />
        )}
        <BaseToolbar.Group
          className={cn("flex gap-1", orientation === "vertical" && "flex-col items-stretch")}
        >
          {items.map((item) => (
            <BaseToolbar.Button
              key={item.id}
              aria-label={item.ariaLabel}
              disabled={item.disabled}
              onClick={item.onClick}
              className={toolbarButtonVariants()}
            >
              {item.label}
            </BaseToolbar.Button>
          ))}
        </BaseToolbar.Group>
      </div>
    ))}
  </BaseToolbar.Root>
);
