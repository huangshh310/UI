// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** ScrollArea：统一滚动条外观并暴露溢出状态的滚动容器。 */

import { cn } from "@/lib/utils";
import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { type CSSProperties, type ReactNode } from "react";

export const SCROLL_AREA_ROOT_CLASS = "relative overflow-hidden";
export const SCROLL_AREA_VIEWPORT_CLASS = "size-full overscroll-contain outline-none";
export const SCROLL_AREA_BAR_CLASS =
  "flex touch-none select-none p-0.5 transition-colors duration-(--ui-duration-fast) data-[orientation=vertical]:w-2.5 data-[orientation=horizontal]:h-2.5";
export const SCROLL_AREA_THUMB_CLASS =
  "relative flex-1 rounded-full bg-border hover:bg-muted-foreground/40";
export interface ScrollAreaProps {
  /** 滚动内容 */
  children: ReactNode;
  /** 容器高度，数字按 px 处理 */
  height?: number | string;
  /** 容器宽度，数字按 px 处理 */
  width?: number | string;
  /** 需要显示的滚动条方向，默认 vertical */
  orientation?: "vertical" | "horizontal" | "both";
  /** 未溢出时是否仍保留滚动条节点，默认 false */
  keepScrollbarsMounted?: boolean;
  /** 根节点类名 */
  className?: string;
  /** 根节点内联样式，与 height/width 合并（同名键以 style 为准） */
  style?: CSSProperties;
  /** 视口节点类名 */
  viewportClassName?: string;
}
const size = (value: number | string | undefined) =>
  typeof value === "number" ? `${value}px` : value;

export const ScrollArea = ({
  children,
  height,
  width,
  orientation = "vertical",
  keepScrollbarsMounted = false,
  className,
  style,
  viewportClassName,
}: ScrollAreaProps) => (
  <BaseScrollArea.Root
    data-slot="scroll-area"
    className={cn(SCROLL_AREA_ROOT_CLASS, className)}
    style={{ height: size(height), width: size(width), ...style }}
  >
    <BaseScrollArea.Viewport
      data-slot="scroll-area-viewport"
      className={cn(SCROLL_AREA_VIEWPORT_CLASS, viewportClassName)}
    >
      {children}
    </BaseScrollArea.Viewport>
    {orientation !== "horizontal" && (
      <BaseScrollArea.Scrollbar
        orientation="vertical"
        data-slot="scroll-area-scrollbar"
        keepMounted={keepScrollbarsMounted}
        className={SCROLL_AREA_BAR_CLASS}
      >
        <BaseScrollArea.Thumb data-slot="scroll-area-thumb" className={SCROLL_AREA_THUMB_CLASS} />
      </BaseScrollArea.Scrollbar>
    )}
    {orientation !== "vertical" && (
      <BaseScrollArea.Scrollbar
        orientation="horizontal"
        data-slot="scroll-area-scrollbar"
        keepMounted={keepScrollbarsMounted}
        className={SCROLL_AREA_BAR_CLASS}
      >
        <BaseScrollArea.Thumb data-slot="scroll-area-thumb" className={SCROLL_AREA_THUMB_CLASS} />
      </BaseScrollArea.Scrollbar>
    )}
    {orientation === "both" && <BaseScrollArea.Corner className="bg-transparent" />}
  </BaseScrollArea.Root>
);
