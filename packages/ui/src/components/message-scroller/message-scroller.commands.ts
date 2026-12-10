"use client";

/**
 * MessageScroller 的命令与监听 hooks：回底、回合导航、滚动事件与观察者装配。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  MessageScrollerHandle,
  MessageScrollerProps,
  MessageScrollerTurnDirection,
} from "./message-scroller.types.js";
import {
  findTurnOffset,
  handleScrollEvent,
  isNearBottom,
  pinToBottom,
  resolveBehavior,
  type ScrollState,
} from "./message-scroller.shared.js";

export type ViewportRef = React.RefObject<HTMLDivElement | null>;

interface CommandOptions {
  bottomThreshold: number;
  topThreshold: number;
  hasMore: boolean;
  turnSelector: string;
  onLoadEarlier?: () => Promise<void> | void;
}

/** 回底命令：恢复跟随并按 smooth 偏好滚动定位 */
export const useScrollToBottom = (
  viewportRef: ViewportRef,
  commitAtBottom: (value: boolean) => void,
) =>
  useCallback(
    (opts?: { smooth?: boolean }) => {
      const el = viewportRef.current;
      if (!el) {
        return;
      }
      commitAtBottom(true);
      pinToBottom(el, resolveBehavior(opts?.smooth ?? true));
    },
    [viewportRef, commitAtBottom],
  );

/** 回合导航命令：在 turnSelector 标记的元素间前后跳跃，跳跃视为离开底部 */
export const useScrollToTurn = (
  viewportRef: ViewportRef,
  turnSelector: string,
  commitAtBottom: (value: boolean) => void,
) =>
  useCallback(
    (direction: MessageScrollerTurnDirection) => {
      const el = viewportRef.current;
      if (!el) {
        return;
      }
      const target = findTurnOffset(el, turnSelector, direction);
      if (target === null || typeof el.scrollTo !== "function") {
        return;
      }
      commitAtBottom(false);
      el.scrollTo({ top: target, behavior: resolveBehavior(true) });
    },
    [viewportRef, commitAtBottom, turnSelector],
  );

/** 滚动监听：同步贴底状态并按需触发加载更早（触发时同步打开加载标记） */
export const useScrollHandler = (
  viewportRef: ViewportRef,
  stateRef: React.RefObject<ScrollState>,
  options: CommandOptions,
  commitAtBottom: (value: boolean) => void,
  setCanScrollUp: (value: boolean) => void,
  setInternalLoading: (value: boolean) => void,
) => {
  const { bottomThreshold, topThreshold, hasMore, onLoadEarlier } = options;
  const releaseLoading = useCallback(() => setInternalLoading(false), [setInternalLoading]);
  return useCallback(() => {
    const el = viewportRef.current;
    if (!el) {
      return;
    }
    handleScrollEvent(
      el,
      stateRef.current,
      bottomThreshold,
      topThreshold,
      hasMore,
      onLoadEarlier,
      commitAtBottom,
      setCanScrollUp,
      releaseLoading,
      () => setInternalLoading(true),
    );
  }, [
    viewportRef,
    stateRef,
    bottomThreshold,
    topThreshold,
    hasMore,
    onLoadEarlier,
    commitAtBottom,
    setCanScrollUp,
    setInternalLoading,
    releaseLoading,
  ]);
};

/** 内容增长处理：贴底则跟随滚到底，离底只刷新贴底判定 */
export const useGrowthFollow = (
  stateRef: React.RefObject<ScrollState>,
  bottomThreshold: number,
  commitAtBottom: (value: boolean) => void,
  setCanScrollUp: (value: boolean) => void,
) =>
  useCallback(
    (el: HTMLElement) => {
      const state = stateRef.current;
      if (state.compensating || state.loading) {
        return;
      }
      if (state.atBottom) {
        pinToBottom(el);
        setCanScrollUp(el.scrollTop > 0);
      } else {
        commitAtBottom(isNearBottom(el, bottomThreshold));
      }
    },
    [stateRef, bottomThreshold, commitAtBottom, setCanScrollUp],
  );

/** 观察者装配：ResizeObserver 跟踪内容高度，MutationObserver 兜住等高结构变化 */
export const useScrollerObservers = (
  viewportRef: ViewportRef,
  contentRef: ViewportRef,
  handleGrowth: (el: HTMLElement) => void,
) => {
  useEffect(() => {
    const content = contentRef.current;
    if (!content) {
      return;
    }
    const notify = () => {
      const el = viewportRef.current;
      if (el) {
        handleGrowth(el);
      }
    };
    const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(notify) : null;
    resizeObserver?.observe(content);
    const mutationObserver = new MutationObserver(notify);
    mutationObserver.observe(content, { childList: true, subtree: true, characterData: true });
    return () => {
      resizeObserver?.disconnect();
      mutationObserver.disconnect();
    };
  }, [viewportRef, contentRef, handleGrowth]);
};

/** 贴底状态收敛：值变化时广播并更新渲染态 */
const useCommitAtBottom = (
  stateRef: React.RefObject<ScrollState>,
  initialAtBottom: boolean,
  onAtBottomChange?: (atBottom: boolean) => void,
) => {
  const [isAtBottom, setIsAtBottom] = useState(initialAtBottom);
  const commitAtBottom = useCallback(
    (value: boolean) => {
      const state = stateRef.current;
      if (state.atBottom === value) {
        return;
      }
      state.atBottom = value;
      onAtBottomChange?.(value);
      setIsAtBottom(value);
    },
    [stateRef, onAtBottomChange],
  );
  return { isAtBottom, commitAtBottom };
};

/** 汇聚滚动容器的状态引用与贴底/加载状态，供核心 hook 与各命令共用 */
const useScrollerState = (initialPosition: "top" | "bottom") => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<ScrollState>({
    atBottom: initialPosition === "bottom",
    loading: false,
    compensating: false,
  });
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [internalLoading, setInternalLoading] = useState(false);
  return {
    viewportRef,
    contentRef,
    stateRef,
    canScrollUp,
    setCanScrollUp,
    internalLoading,
    setInternalLoading,
  };
};

export interface MessageScrollerCore {
  viewportRef: ViewportRef;
  contentRef: ViewportRef;
  handleScroll: () => void;
  handle: MessageScrollerHandle;
}

/** 组装滚动命令 handle：受控 loading 优先，回退内部加载态 */
const useScrollerHandle = (
  isAtBottom: boolean,
  canScrollUp: boolean,
  controlledLoading: boolean | undefined,
  internalLoading: boolean,
  unreadCount: number,
  scrollToBottom: () => void,
  scrollToTurn: (direction: MessageScrollerTurnDirection) => void,
): MessageScrollerHandle =>
  useMemo(
    () => ({
      isAtBottom,
      canScrollUp,
      loadingEarlier: controlledLoading ?? internalLoading,
      unreadCount,
      scrollToBottom,
      scrollToTurn,
    }),
    [
      isAtBottom,
      canScrollUp,
      controlledLoading,
      internalLoading,
      unreadCount,
      scrollToBottom,
      scrollToTurn,
    ],
  );

export const useMessageScrollerCore = (props: MessageScrollerProps): MessageScrollerCore => {
  const { initialPosition = "bottom", bottomThreshold = 24, topThreshold = 48 } = props;
  const {
    hasMore = true,
    loadingEarlier: controlledLoading,
    unreadCount = 0,
    turnSelector = "[data-turn]",
    onLoadEarlier,
    onAtBottomChange,
  } = props;
  const {
    viewportRef,
    contentRef,
    stateRef,
    canScrollUp,
    setCanScrollUp,
    internalLoading,
    setInternalLoading,
  } = useScrollerState(initialPosition);
  const { isAtBottom, commitAtBottom } = useCommitAtBottom(
    stateRef,
    initialPosition === "bottom",
    onAtBottomChange,
  );
  const scrollToBottom = useScrollToBottom(viewportRef, commitAtBottom);
  const scrollToTurn = useScrollToTurn(viewportRef, turnSelector, commitAtBottom);
  const handleGrowth = useGrowthFollow(stateRef, bottomThreshold, commitAtBottom, setCanScrollUp);
  useScrollerObservers(viewportRef, contentRef, handleGrowth);
  const handleScroll = useScrollHandler(
    viewportRef,
    stateRef,
    { bottomThreshold, topThreshold, hasMore, turnSelector, onLoadEarlier },
    commitAtBottom,
    setCanScrollUp,
    setInternalLoading,
  );

  const handle = useScrollerHandle(
    isAtBottom,
    canScrollUp,
    controlledLoading,
    internalLoading,
    unreadCount,
    scrollToBottom,
    scrollToTurn,
  );

  return { viewportRef, contentRef, handleScroll, handle };
};
