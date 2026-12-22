// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** Toolbar：把相关命令按钮组织为一个可键盘漫游的工具条。 */

import { cn } from "@/lib/utils";
import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { cva } from "class-variance-authority";
import { type CSSProperties, type ReactNode } from "react";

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
  "inline-flex h-8 min-w-8 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent px-2 font-sans text-sm font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
);
/** 工具条中的一个命令按钮 */
export interface ToolbarButtonItem {
  /** 稳定标识，作为 onItemClick 载荷的一部分 */
  id: string;
  /** 按钮内容 */
  label: ReactNode;
  /** 仅图标时的无障碍名称 */
  ariaLabel?: string;
  /** 禁用该按钮 */
  disabled?: boolean;
  /** 点击该按钮时触发 */
  onClick?: () => void;
}

export interface ToolbarProps {
  /** 按组划分的命令按钮，组间渲染分隔符 */
  groups: ToolbarButtonItem[][];
  /** 任意按钮被点击时触发，回调被点击的条目；与条目自身的 onClick 同时生效 */
  onItemClick?: (item: ToolbarButtonItem) => void;
  /** 排列与方向键导航方向 */
  orientation?: "horizontal" | "vertical";
  /** 禁用整个工具条 */
  disabled?: boolean;
  /** 方向键在首尾之间循环 */
  loopFocus?: boolean;
  /** 根节点附加类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
  /** 工具条的无障碍名称 */
  "aria-label"?: string;
  /** 以外部元素作为工具条的无障碍名称 */
  "aria-labelledby"?: string;
}
const ToolbarGroup = ({
  items,
  vertical,
  onItemClick,
}: {
  items: ToolbarButtonItem[];
  vertical: boolean;
  onItemClick?: (item: ToolbarButtonItem) => void;
}) => (
  <BaseToolbar.Group
    data-slot="toolbar-group"
    className={cn("flex gap-1", vertical && "flex-col items-stretch")}
  >
    {items.map((item) => (
      <BaseToolbar.Button
        key={item.id}
        data-slot="toolbar-button"
        aria-label={item.ariaLabel}
        disabled={item.disabled}
        onClick={() => {
          item.onClick?.();
          onItemClick?.(item);
        }}
        className={toolbarButtonVariants()}
      >
        {item.label}
      </BaseToolbar.Button>
    ))}
  </BaseToolbar.Group>
);

export const Toolbar = ({
  groups,
  onItemClick,
  orientation = "horizontal",
  disabled,
  loopFocus = true,
  className,
  style,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: ToolbarProps) => (
  <BaseToolbar.Root
    orientation={orientation}
    disabled={disabled}
    loopFocus={loopFocus}
    aria-label={ariaLabel}
    aria-labelledby={ariaLabelledBy}
    data-slot="toolbar"
    className={cn(toolbarVariants({ orientation }), className)}
    style={style}
  >
    {groups.map((items, groupIndex) => (
      <div key={items[0]?.id ?? groupIndex} className="contents">
        {groupIndex > 0 && (
          <BaseToolbar.Separator
            data-slot="toolbar-separator"
            className="bg-border data-[orientation=vertical]:mx-1 data-[orientation=vertical]:w-px data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px"
          />
        )}
        <ToolbarGroup
          items={items}
          vertical={orientation === "vertical"}
          onItemClick={onItemClick}
        />
      </div>
    ))}
  </BaseToolbar.Root>
);
