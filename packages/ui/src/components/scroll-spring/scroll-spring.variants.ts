/**
 * ScrollSpring 的样式定义：滚动容器与焦点环。
 */

/** 纯滚动容器的焦点环：与 MessageScroller 同款 inset ring */
export const SCROLL_SPRING_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

/**
 * 滚动容器：纵向滚动、链条裁断在自身、高度由父级约束。
 * overflow-anchor 必须关闭——浏览器自带的滚动锚定会在上方内容尺寸变化时
 * 静默改写 scrollTop，与组件自己的弹簧跟随互相打架，并被接管检测误读。
 */
export const SCROLL_SPRING_ROOT_CLASS = `box-border min-h-0 w-full overflow-x-hidden overflow-y-auto overscroll-contain [overflow-anchor:none] ${SCROLL_SPRING_FOCUS_RING}`;
