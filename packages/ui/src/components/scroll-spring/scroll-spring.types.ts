/**
 * ScrollSpring 的类型定义：容器 Props、hook 入参与句柄。
 */
import type { ComponentProps, RefObject } from "react";

export interface ScrollSpringProps extends ComponentProps<"div"> {
  /**
   * 是否启用流式跟随，默认 true。
   * false 时是普通滚动容器；从 false 切回 true 会重新绑定并钉到底部。
   */
  active?: boolean;
  /** 跟随状态翻转回调：用户上滑解绑时为 false，回到底部重新绑定时为 true */
  onFollowingChange?: (following: boolean) => void;
}

export interface UseScrollSpringOptions {
  /**
   * 外部滚动元素 ref。传入时 hook 直接接管该元素；
   * 不传时使用内部 ref，由调用方自行绑定到滚动元素上。
   */
  ref?: RefObject<HTMLElement | null>;
  /** 是否启用流式跟随，默认 true */
  active?: boolean;
  /** 跟随状态翻转回调：用户上滑解绑时为 false，回到底部重新绑定时为 true */
  onFollowingChange?: (following: boolean) => void;
}

export interface ScrollSpringHandle {
  /** 绑定到滚动元素的 ref（外部传入时即该 ref） */
  ref: RefObject<HTMLElement | null>;
  /** 当前是否处于跟随状态（用户上滑解绑后为 false） */
  following: boolean;
  /** 重新绑定并立即钉到底部（reduced-motion 之外也不做弹簧，导航跳跃不滑翔） */
  scrollToBottom: () => void;
}
