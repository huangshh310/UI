"use client";

/**
 * useScrollSpring：给滚动容器接入流式跟随弹簧的 hook。
 *
 * 设计灵感来自 monocode（MIT License）useBottomChatMotion 与 t3code（MIT License）
 * useTimelineFollow 两家独立发明的流式跟随（速度弹簧 + 增长速率前馈、
 * 用户手势意图决定解绑/重绑），按 matt-ui 约定重写为直写 scrollTop 的形态。
 *
 * 与 MessageScroller 的分工：MessageScroller 是二元贴底原语（立即吸底、
 * 加载更早、未读徽标），ScrollSpring 只做流式增长期的运动质量——
 * 增长时以弹簧滑行而不是瞬间吸底。需要完整聊天滚动语义时用 MessageScroller，
 * 需要流式跟随的运动质感时用 ScrollSpring。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  createScrollSpringController,
  type ScrollSpringController,
} from "./scroll-spring-controller.js";
import type { ScrollSpringHandle, UseScrollSpringOptions } from "./scroll-spring.types.js";

export const useScrollSpring = (options: UseScrollSpringOptions = {}): ScrollSpringHandle => {
  const { active = true, onFollowingChange } = options;
  const internalRef = useRef<HTMLElement | null>(null);
  const ref = options.ref ?? internalRef;
  const [following, setFollowing] = useState(active);
  // 事件回调在 DOM 事件时刻读取最新状态，ref 容器绕过闭包过期；
  // 所有翻转都经过 commitFollowing 同步写入，无需渲染期镜像
  const followingRef = useRef(following);
  const controllerRef = useRef<ScrollSpringController | null>(null);
  // 最新回调存入 ref：翻转发生在 DOM 事件中，不随回调身份变化重建控制器
  const onChangeRef = useRef(onFollowingChange);
  useEffect(() => {
    onChangeRef.current = onFollowingChange;
  }, [onFollowingChange]);

  const commitFollowing = useCallback((value: boolean) => {
    if (followingRef.current === value) return;
    followingRef.current = value;
    setFollowing(value);
    onChangeRef.current?.(value);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !active) return;
    const controller = createScrollSpringController(el, {
      onFollowingChange: commitFollowing,
      isFollowing: () => followingRef.current,
    });
    controllerRef.current = controller;
    // 激活即重新绑定：挂载与 active 从 false 切回都钉到底部
    commitFollowing(true);
    controller.pinInstant();
    return () => {
      controllerRef.current = null;
      controller.dispose();
    };
  }, [ref, active, commitFollowing]);

  const scrollToBottom = useCallback(() => {
    controllerRef.current?.scrollToBottom();
  }, []);

  return useMemo(() => ({ ref, following, scrollToBottom }), [ref, following, scrollToBottom]);
};
