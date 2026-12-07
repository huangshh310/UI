/** ScrollArea 的样式定义。 */
export const SCROLL_AREA_ROOT_CLASS = "relative overflow-hidden";
export const SCROLL_AREA_VIEWPORT_CLASS = "size-full overscroll-contain outline-none";
export const SCROLL_AREA_BAR_CLASS =
  "flex touch-none select-none p-0.5 transition-colors duration-(--ui-duration-fast) data-[orientation=vertical]:w-2.5 data-[orientation=horizontal]:h-2.5";
export const SCROLL_AREA_THUMB_CLASS =
  "relative flex-1 rounded-full bg-border hover:bg-muted-foreground/40";
