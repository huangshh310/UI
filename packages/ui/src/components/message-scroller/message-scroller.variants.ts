/**
 * MessageScroller 的样式定义：撑满父容器的滚动视口、内容列与贴底悬浮归位按钮。
 */

export const MESSAGE_SCROLLER_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

/** 根容器：撑满父级（需父容器约束高度），隐藏溢出由视口承担 */
export const MESSAGE_SCROLLER_ROOT_CLASS =
  "relative box-border flex size-full min-h-0 flex-col overflow-hidden";

export const MESSAGE_SCROLLER_VIEWPORT_CLASS = `box-border min-h-0 w-full flex-1 overflow-x-hidden overflow-y-auto overscroll-contain ${MESSAGE_SCROLLER_FOCUS_RING}`;

/** 内容列：最小高度撑满视口，便于短内容时底部对齐与 ResizeObserver 追踪 */
export const MESSAGE_SCROLLER_CONTENT_CLASS = "box-border flex min-h-full flex-col";

/** 零高度 sticky 停靠条：不占布局空间，让按钮相对视口漂浮而不是随内容滚走 */
export const MESSAGE_SCROLLER_DOCK_CLASS = "pointer-events-none sticky bottom-0 z-10 h-0";

export const MESSAGE_SCROLLER_BUTTON_CLASS = `absolute bottom-3.5 left-1/2 inline-flex h-8 -translate-x-1/2 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-full border border-solid border-border bg-popover/95 px-3.5 font-sans text-xs font-medium text-popover-foreground shadow-md backdrop-blur-md transition-[opacity,transform,border-color,background-color] duration-(--ui-duration-fast) hover:border-foreground/25 hover:bg-popover motion-reduce:transition-none data-[visible=false]:pointer-events-none data-[visible=false]:translate-y-1 data-[visible=false]:opacity-0 dark:border-white/15 dark:hover:border-white/25 ${MESSAGE_SCROLLER_FOCUS_RING}`;

export const MESSAGE_SCROLLER_BADGE_CLASS =
  "inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 font-sans text-[10px] font-semibold leading-4 text-primary-foreground";
