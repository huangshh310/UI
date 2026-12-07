// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** ScrollArea：统一滚动条外观并暴露溢出状态的滚动容器。 */

import { cn } from "@/lib/utils";
import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { type ReactNode } from "react";

export const SCROLL_AREA_ROOT_CLASS = "relative overflow-hidden";
export const SCROLL_AREA_VIEWPORT_CLASS = "size-full overscroll-contain outline-none";
export const SCROLL_AREA_BAR_CLASS =
  "flex touch-none select-none p-0.5 transition-colors duration-(--ui-duration-fast) data-[orientation=vertical]:w-2.5 data-[orientation=horizontal]:h-2.5";
export const SCROLL_AREA_THUMB_CLASS =
  "relative flex-1 rounded-full bg-border hover:bg-muted-foreground/40";
export interface ScrollAreaProps {
  children: ReactNode;
  height?: number | string;
  width?: number | string;
  orientation?: "vertical" | "horizontal" | "both";
  keepScrollbarsMounted?: boolean;
  className?: string;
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
  viewportClassName,
}: ScrollAreaProps) => (
  <BaseScrollArea.Root
    data-slot="scroll-area"
    className={cn(SCROLL_AREA_ROOT_CLASS, className)}
    style={{ height: size(height), width: size(width) }}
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
        keepMounted={keepScrollbarsMounted}
        className={SCROLL_AREA_BAR_CLASS}
      >
        <BaseScrollArea.Thumb className={SCROLL_AREA_THUMB_CLASS} />
      </BaseScrollArea.Scrollbar>
    )}
    {orientation !== "vertical" && (
      <BaseScrollArea.Scrollbar
        orientation="horizontal"
        keepMounted={keepScrollbarsMounted}
        className={SCROLL_AREA_BAR_CLASS}
      >
        <BaseScrollArea.Thumb className={SCROLL_AREA_THUMB_CLASS} />
      </BaseScrollArea.Scrollbar>
    )}
    {orientation === "both" && <BaseScrollArea.Corner className="bg-transparent" />}
  </BaseScrollArea.Root>
);
