"use client";

/**
 * ScrollSpring：流式跟随弹簧的滚动容器。
 *
 * 流式内容增长时以速度弹簧滑行跟随末端（学习增长速率同速滑行，
 * 最多尾随 32px），而不是二元贴底的瞬间吸底；用户上滑离开即解绑，
 * 滚回底部附近自动重新绑定。热路径直写 DOM scrollTop，不触发 React 重渲染。
 * 复杂滚动语义（加载更早、回合导航、未读徽标）请使用 MessageScroller，
 * 本组件专注流式增长期的运动质量。
 */
import { cn } from "@matt-ui/utils";
import { useCallback, useRef, type Ref } from "react";
import type { ScrollSpringProps } from "./scroll-spring.types.js";
import { SCROLL_SPRING_ROOT_CLASS } from "./scroll-spring.variants.js";
import { useScrollSpring } from "./use-scroll-spring.js";

/** 透传用户 ref：函数 ref 直接调用，对象 ref 写入 current */
const assignRef = (ref: Ref<HTMLDivElement> | undefined, node: HTMLDivElement | null) => {
  if (typeof ref === "function") {
    ref(node);
  } else if (ref) {
    ref.current = node;
  }
};

export const ScrollSpring = ({
  active = true,
  onFollowingChange,
  className,
  children,
  ref: userRef,
  ...props
}: ScrollSpringProps) => {
  // 视口 ref 在组件层创建并注入 hook：React 写入、弹簧读取，职责互不越界
  const viewportRef = useRef<HTMLElement | null>(null);
  const spring = useScrollSpring({ ref: viewportRef, active, onFollowingChange });
  const mergedRef = useCallback(
    (node: HTMLDivElement | null) => {
      viewportRef.current = node;
      assignRef(userRef, node);
    },
    [userRef],
  );

  return (
    <div
      ref={mergedRef}
      data-slot="scroll-spring"
      data-following={spring.following}
      className={cn(SCROLL_SPRING_ROOT_CLASS, className)}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 纯滚动容器必须可键盘聚焦
      tabIndex={0}
      {...props}
    >
      {children}
    </div>
  );
};
