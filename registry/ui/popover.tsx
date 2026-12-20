// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Popover：锚定到触发元素的轻量内容弹层。
 *
 * 底层浮层原语 提供定位、焦点管理、Escape 关闭和外部交互关闭；
 * 这里只提供统一表面、标题/说明与高层 Props 组合。
 */

import { cn } from "@/lib/utils";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { type CSSProperties, type ReactElement, type ReactNode } from "react";

export const POPOVER_POSITIONER_CLASS = "z-(--ui-z-popover) outline-none";
export const POPOVER_POPUP_CLASS =
  "w-72 overflow-hidden rounded-xl border border-solid border-border/80 bg-popover p-3 text-popover-foreground shadow-[0_12px_32px_-10px_rgba(0,0,0,0.16)] outline-none backdrop-blur-xl transition-[opacity,transform] duration-(--ui-duration-fast) ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none dark:border-white/10 dark:shadow-[0_18px_42px_-12px_rgba(0,0,0,0.7)]";
export const POPOVER_TITLE_CLASS = "m-0 mb-1 text-sm font-semibold tracking-tight text-foreground";
export const POPOVER_DESCRIPTION_CLASS = "m-0 mb-2 text-xs leading-relaxed text-muted-foreground";
export type PopoverSide = "top" | "bottom" | "left" | "right";
export type PopoverAlign = "start" | "center" | "end";

/** 锚定到触发元素的轻量弹层 Props。 */
export interface PopoverProps {
  /** 受控的打开状态 */
  open?: boolean;
  /** 非受控的初始打开状态 */
  defaultOpen?: boolean;
  /** 打开状态变化时触发 */
  onOpenChange?: (open: boolean) => void;
  /** 触发元素；会直接渲染为触发器，不额外包裹按钮（受控模式下可省略） */
  trigger?: ReactElement;
  /** 弹层标题；提供时作为可访问名称 */
  label?: string;
  /** 标题下方的辅助说明 */
  description?: ReactNode;
  children?: ReactNode;
  side?: PopoverSide;
  align?: PopoverAlign;
  sideOffset?: number;
  /** 合并到弹层表面的类名 */
  className?: string;
  /** 透传到弹层表面的内联样式 */
  style?: CSSProperties;
}
export const Popover = ({
  trigger,
  label,
  description,
  children,
  side = "bottom",
  align = "center",
  sideOffset = 6,
  className,
  style,
  open,
  defaultOpen,
  onOpenChange,
}: PopoverProps) => (
  <BasePopover.Root
    open={open}
    defaultOpen={defaultOpen}
    onOpenChange={(next) => onOpenChange?.(next)}
  >
    {trigger && <BasePopover.Trigger render={trigger} />}
    <BasePopover.Portal>
      <BasePopover.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        className={POPOVER_POSITIONER_CLASS}
      >
        <BasePopover.Popup
          data-slot="popover"
          className={cn(POPOVER_POPUP_CLASS, className)}
          style={style}
        >
          {label && <BasePopover.Title className={POPOVER_TITLE_CLASS}>{label}</BasePopover.Title>}
          {description && (
            <BasePopover.Description className={POPOVER_DESCRIPTION_CLASS}>
              {description}
            </BasePopover.Description>
          )}
          {children}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  </BasePopover.Root>
);
