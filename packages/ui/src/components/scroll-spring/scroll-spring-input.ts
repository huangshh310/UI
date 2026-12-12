/**
 * ScrollSpring 的输入通道：滚轮、键盘、触摸与滚动事件的监听装配。
 *
 * 与控制器主模块分离的原因：这组函数只负责「把 DOM 事件翻译成语义动作」
 * （解绑、重绑、补测），不理解弹簧的帧循环与写入账本；
 * 主模块则只管跟随状态机与 scrollTop 直写，互不越界。
 */
import type { ScrollSpringRuntime } from "./scroll-spring-runtime.js";
import { userTookOver } from "./scroll-spring-runtime.js";

/** 重新绑定的距底阈值（px）：用户滚回底部附近即恢复跟随 */
export const REJOIN_THRESHOLD_PX = 48;

/** 解绑跟随的上滚按键 */
const RELEASE_KEYS = new Set(["ArrowUp", "PageUp", "Home"]);

/**
 * 滚轮事件是否被内部嵌套滚动容器消费：
 * 从事件目标向上走到容器本身，途中存在还能向上滚的滚动盒，
 * 说明这次上滚发生在嵌套区域（如代码块），不算离开底部。
 */
const innerScrollerTakes = (container: HTMLElement, event: WheelEvent): boolean => {
  let node = event.target as HTMLElement | null;
  while (node && node !== container) {
    if (node instanceof HTMLElement) {
      const overflowY = getComputedStyle(node).overflowY;
      const scrollable = overflowY === "auto" || overflowY === "scroll";
      if (scrollable && node.scrollHeight > node.clientHeight && node.scrollTop > 0) {
        return true;
      }
    }
    node = node.parentElement;
  }
  return false;
};

/** 键盘事件是否来自表单控件（输入框里的方向键不应解绑跟随） */
const fromFormControl = (event: KeyboardEvent): boolean => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || target.closest("input, textarea, select") !== null;
};

export interface ScrollHandlers {
  onScroll: () => void;
  onWheel: (event: WheelEvent) => void;
  onKeyDown: (event: KeyboardEvent) => void;
  onTouchMove: () => void;
}

/** 事件通道需要调用的弹簧动作子集 */
export interface InputActions {
  release: () => void;
  rejoin: () => void;
}

/** 滚动与输入事件的处理集合 */
export const createHandlers = (
  el: HTMLElement,
  runtime: ScrollSpringRuntime,
  isFollowing: () => boolean,
  measure: () => void,
  actions: InputActions,
): ScrollHandlers => ({
  // 弹簧自身的 scrollTop 写入也触发 scroll：跟随中对照写入账本识别手动接管，
  // 未跟随时只在停帧时补测并检查回底重绑，避免每帧重复测量
  onScroll: () => {
    if (isFollowing()) {
      // 拖拽滚动条没有专属事件：scrollTop 落在控制器没写过的位置（向上），
      // 就是用户手动接管了滚动，与滚轮上滚/上滑手势同等语义地解绑。
      // 与 tick 共用同一份方向感知判定，弹簧自己的写入总是先记账，不会误判。
      if (userTookOver(el, runtime)) {
        actions.release();
        return;
      }
      if (!runtime.raf) measure();
      return;
    }
    if (el.scrollHeight - el.clientHeight - el.scrollTop <= REJOIN_THRESHOLD_PX) {
      actions.rejoin();
    }
  },
  onWheel: (event) => {
    if (event.deltaY < 0 && !innerScrollerTakes(el, event)) actions.release();
  },
  onKeyDown: (event) => {
    if (!fromFormControl(event) && RELEASE_KEYS.has(event.key)) actions.release();
  },
  onTouchMove: actions.release,
});

/** 装配滚动与输入监听，返回拆除函数 */
export const attachListeners = (el: HTMLElement, handlers: ScrollHandlers): (() => void) => {
  el.addEventListener("scroll", handlers.onScroll, { passive: true });
  el.addEventListener("wheel", handlers.onWheel, { passive: true });
  el.addEventListener("touchmove", handlers.onTouchMove, { passive: true });
  el.addEventListener("keydown", handlers.onKeyDown);
  return () => {
    el.removeEventListener("scroll", handlers.onScroll);
    el.removeEventListener("wheel", handlers.onWheel);
    el.removeEventListener("touchmove", handlers.onTouchMove);
    el.removeEventListener("keydown", handlers.onKeyDown);
  };
};
