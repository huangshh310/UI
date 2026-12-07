"use client";

/** ScrollArea：统一滚动条外观并暴露溢出状态的滚动容器。 */
import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { cn } from "@matt-ui/utils";
import type { ScrollAreaProps } from "./scroll-area.types.js";
import {
  SCROLL_AREA_BAR_CLASS,
  SCROLL_AREA_ROOT_CLASS,
  SCROLL_AREA_THUMB_CLASS,
  SCROLL_AREA_VIEWPORT_CLASS,
} from "./scroll-area.variants.js";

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
