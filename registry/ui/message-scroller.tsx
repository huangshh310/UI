// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * MessageScroller：聊天气泡/助手回复场景的滚动容器原语。
 * 贴底自动跟随内容增长，离开底部浮现归位按钮，滚动近顶锚定加载更早并按高度差补偿视觉位置。
 */

import { cn } from "@/lib/utils";
import { ArrowDown } from "lucide-react";
import {
  createContext,
  type ComponentProps,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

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
/** 初始定位方向：bottom 打开即贴底（默认），top 从顶部开始阅读 */
export type MessageScrollerInitialPosition = "bottom" | "top";

/** 回合导航方向 */
export type MessageScrollerTurnDirection = "prev" | "next";

/** 组件内部生成的用户可见文案 */
export interface MessageScrollerLabels {
  /** 归位按钮默认文案 */
  scrollToBottom: string;
  /** 未读计数徽标格式化 */
  unreadBadge: (count: number) => string;
}

/** useMessageScroller 暴露给会话区内部元素的操作句柄 */
export interface MessageScrollerHandle {
  /** 当前是否处于贴底状态（阈值内视为贴底） */
  isAtBottom: boolean;
  /** 上方是否还有可回滚阅读的内容 */
  canScrollUp: boolean;
  /** 是否正在加载更早的历史内容 */
  loadingEarlier: boolean;
  /** 组件层传入的未读计数（供按钮等自行展示） */
  unreadCount: number;
  /**
   * 回到底部。默认平滑滚动并恢复跟随；传 { smooth: false } 立即定位。
   * 平滑滚动在 prefers-reduced-motion 下自动降级为 instant。
   */
  scrollToBottom: (options?: { smooth?: boolean }) => void;
  /** 在标记了 turnSelector（默认 [data-turn]）的回合元素间前后跳跃 */
  scrollToTurn: (direction: MessageScrollerTurnDirection) => void;
}

export interface MessageScrollerProps extends ComponentProps<"div"> {
  /** 初始定位，默认 "bottom" */
  initialPosition?: MessageScrollerInitialPosition;
  /** 判定贴底的像素阈值，默认 24 */
  bottomThreshold?: number;
  /** 触发加载更早的顶部像素阈值，默认 48 */
  topThreshold?: number;
  /** 是否还有更多历史内容；false 后不再触发 onLoadEarlier，默认 true */
  hasMore?: boolean;
  /** 受控的加载中标记；未传时组件内部维护 */
  loadingEarlier?: boolean;
  /** 用户上滚离开底部期间新增的未读消息数（透传给按钮展示），默认 0 */
  unreadCount?: number;
  /** 回合导航的选择器，默认 "[data-turn]" */
  turnSelector?: string;
  /** 滚动视口元素的追加类名（根 className 之外独立控制视口） */
  viewportClassName?: string;
  /** 覆盖组件内部文案 */
  labels?: Partial<MessageScrollerLabels>;
  /**
   * 滚动近顶时触发加载更早历史。回调 resolve 时应已完成新内容插入，
   * 组件按 scrollHeight 差值补偿滚动位置，保持视觉位置不跳变。
   */
  onLoadEarlier?: () => Promise<void> | void;
  /** 贴底状态变化回调 */
  onAtBottomChange?: (atBottom: boolean) => void;
  /** 固定在滚动视口上方、不随内容滚动的头部插槽（内部可使用 useMessageScroller） */
  header?: ReactNode;
  /** 固定在滚动视口下方、不随内容滚动的尾部插槽（内部可使用 useMessageScroller） */
  footer?: ReactNode;
  children?: ReactNode;
}

export interface MessageScrollerButtonProps extends ComponentProps<"button"> {
  /** 按钮文案，缺省取 labels.scrollToBottom */
  label?: string;
  /** 是否处于加载态，加载期间自动禁用按钮并标记 aria-busy */
  loading?: boolean;
  /** 覆盖按钮与未读徽标文案 */
  labels?: Partial<MessageScrollerLabels>;
  /** 自定义按钮内容；未传时渲染下拉箭头 + 文案 + 未读计数徽标 */
  children?: ReactNode;
}
type ViewportRef = React.RefObject<HTMLDivElement | null>;

interface CommandOptions {
  bottomThreshold: number;
  topThreshold: number;
  hasMore: boolean;
  turnSelector: string;
  onLoadEarlier?: () => Promise<void> | void;
}

/** 回底命令：恢复跟随并按 smooth 偏好滚动定位 */
const useScrollToBottom = (viewportRef: ViewportRef, commitAtBottom: (value: boolean) => void) =>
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
const useScrollToTurn = (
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
const useScrollHandler = (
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
const useGrowthFollow = (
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
const useScrollerObservers = (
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

interface MessageScrollerCore {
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

const useMessageScrollerCore = (props: MessageScrollerProps): MessageScrollerCore => {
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
/** 平滑滚动在减弱动效偏好下降级为 instant */
const resolveBehavior = (smooth: boolean): ScrollBehavior => {
  if (!smooth) {
    return "auto";
  }
  const reduced =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return reduced ? "instant" : "smooth";
};

const isNearBottom = (el: HTMLElement, threshold: number) =>
  el.scrollHeight - el.clientHeight - el.scrollTop <= threshold;

interface ScrollState {
  /** 当前是否处于贴底（跟随）状态 */
  atBottom: boolean;
  /** 是否正在加载更早（锁定期内不再重复触发） */
  loading: boolean;
  /** 是否正在做加载后的位置补偿 */
  compensating: boolean;
}

/** 直接定位到底部（用于跟随与初始化，以及回底跳跃） */
const pinToBottom = (el: HTMLElement, behavior: ScrollBehavior = "auto") => {
  if (typeof el.scrollTo === "function") {
    el.scrollTo({ top: el.scrollHeight, behavior });
  }
};

/** 顶部加载更早：触发回调并在完成后按 scrollHeight 差值补偿滚动位置 */
const runLoadEarlier = (
  viewport: HTMLElement,
  state: ScrollState,
  onLoadEarlier: () => Promise<void> | void,
  releaseLoading: () => void,
) => {
  const beforeHeight = viewport.scrollHeight;
  const beforeTop = viewport.scrollTop;
  state.loading = true;
  const done = (compensate: boolean) => {
    if (compensate) {
      // 顶部插入内容后保持视觉位置：补偿新增高度差
      const delta = viewport.scrollHeight - beforeHeight;
      if (delta > 0) {
        state.compensating = true;
        viewport.scrollTop = beforeTop + delta;
        state.compensating = false;
      }
    }
    state.loading = false;
    releaseLoading();
  };
  try {
    const result = onLoadEarlier();
    if (result && typeof result.then === "function") {
      result.then(
        () => done(true),
        () => done(false),
      );
    } else {
      done(true);
    }
  } catch {
    done(false);
  }
};

/** 在给定方向寻找目标回合元素的滚动偏移；无目标返回 null */
const findTurnOffset = (viewport: HTMLElement, selector: string, direction: "prev" | "next") => {
  const turns = viewport.querySelectorAll<HTMLElement>(selector);
  if (turns.length === 0) {
    return null;
  }
  const base = viewport.getBoundingClientRect().top;
  const offsets = Array.from(turns, (turn) => turn.getBoundingClientRect().top - base);
  const tolerance = 4;
  if (direction === "next") {
    const hit = offsets.find((offset) => offset > tolerance);
    return hit === undefined ? null : viewport.scrollTop + hit;
  }
  const hit = offsets.filter((offset) => offset < -tolerance).pop();
  return hit === undefined ? null : viewport.scrollTop + hit;
};

/** 滚动事件处理：同步贴底状态、可回滚标记，并按需触发加载更早 */
const handleScrollEvent = (
  viewport: HTMLElement,
  state: ScrollState,
  bottomThreshold: number,
  topThreshold: number,
  hasMore: boolean,
  onLoadEarlier: (() => Promise<void> | void) | undefined,
  commitAtBottom: (value: boolean) => void,
  setCanScrollUp: (value: boolean) => void,
  releaseLoading: () => void,
  beginLoading: () => void,
) => {
  if (!state.compensating) {
    commitAtBottom(isNearBottom(viewport, bottomThreshold));
  }
  setCanScrollUp(viewport.scrollTop > 0);
  if (
    state.compensating ||
    !onLoadEarlier ||
    !hasMore ||
    state.loading ||
    viewport.scrollTop > topThreshold
  ) {
    return false;
  }
  beginLoading();
  runLoadEarlier(viewport, state, onLoadEarlier, releaseLoading);
  return true;
};
const DEFAULT_MESSAGE_SCROLLER_LABELS: MessageScrollerLabels = {
  scrollToBottom: "回到底部",
  unreadBadge: (count) => (count > 99 ? "99+" : String(count)),
};

const MessageScrollerCtx = createContext<MessageScrollerHandle | null>(null);
const MessageScrollerLabelsCtx = createContext<MessageScrollerLabels>(
  DEFAULT_MESSAGE_SCROLLER_LABELS,
);

/** 必须在 MessageScroller 内部使用，否则视为编程错误直接抛错 */
export const useMessageScroller = (): MessageScrollerHandle => {
  const ctx = useContext(MessageScrollerCtx);
  if (!ctx) {
    throw new Error("useMessageScroller 必须在 <MessageScroller> 内部使用");
  }
  return ctx;
};

function extractRootDivProps(props: MessageScrollerProps) {
  const {
    initialPosition: _ip,
    bottomThreshold: _bt,
    topThreshold: _tt,
    hasMore: _hm,
    loadingEarlier: _le,
    unreadCount: _uc,
    turnSelector: _ts,
    viewportClassName: _vc,
    labels: _lb,
    onLoadEarlier: _ole,
    onAtBottomChange: _oabc,
    header: _hd,
    footer: _ft,
    className: _cn,
    children: _ch,
    ...rest
  } = props;
  return rest;
}

export const MessageScroller = (allProps: MessageScrollerProps) => {
  const { className, viewportClassName, header, footer, labels, children } = allProps;
  const { viewportRef, contentRef, handleScroll, handle } = useMessageScrollerCore(allProps);
  const mergedLabels = useMemo(() => ({ ...DEFAULT_MESSAGE_SCROLLER_LABELS, ...labels }), [labels]);

  return (
    <MessageScrollerCtx.Provider value={handle}>
      <MessageScrollerLabelsCtx.Provider value={mergedLabels}>
        <div
          data-slot="message-scroller"
          className={cn(MESSAGE_SCROLLER_ROOT_CLASS, className)}
          {...extractRootDivProps(allProps)}
        >
          {header}
          <div
            ref={viewportRef}
            data-slot="message-scroller-viewport"
            className={cn(MESSAGE_SCROLLER_VIEWPORT_CLASS, viewportClassName)}
            aria-busy={handle.loadingEarlier}
            onScroll={handleScroll}
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
            tabIndex={0}
          >
            <div
              ref={contentRef}
              data-slot="message-scroller-content"
              className={MESSAGE_SCROLLER_CONTENT_CLASS}
            >
              {children}
            </div>
          </div>
          {footer}
        </div>
      </MessageScrollerLabelsCtx.Provider>
    </MessageScrollerCtx.Provider>
  );
};

const DefaultButtonBody = ({
  text,
  unreadCount,
  formatBadge,
}: {
  text: string;
  unreadCount: number;
  formatBadge: (count: number) => string;
}) => (
  <>
    <ArrowDown className="size-3.5" aria-hidden />
    <span>{text}</span>
    {unreadCount > 0 && (
      <span data-slot="message-scroller-badge" className={MESSAGE_SCROLLER_BADGE_CLASS}>
        {formatBadge(unreadCount)}
      </span>
    )}
  </>
);

export const MessageScrollerButton = ({
  label,
  loading = false,
  disabled = false,
  labels,
  className,
  onClick,
  children,
  ...props
}: MessageScrollerButtonProps) => {
  const { isAtBottom, unreadCount, scrollToBottom } = useMessageScroller();
  const ctxLabels = useContext(MessageScrollerLabelsCtx);
  const mergedLabels = labels ? { ...ctxLabels, ...labels } : ctxLabels;
  const isDisabled = disabled || loading;

  // 零高度 sticky 停靠条：不占布局空间，又让按钮相对视口漂浮而不是随内容滚走
  return (
    <div data-slot="message-scroller-button-dock" className={MESSAGE_SCROLLER_DOCK_CLASS}>
      <button
        type="button"
        disabled={isDisabled}
        aria-busy={loading || undefined}
        data-slot="message-scroller-button"
        data-visible={!isAtBottom}
        data-loading={loading ? "true" : undefined}
        className={cn(
          MESSAGE_SCROLLER_BUTTON_CLASS,
          "disabled:pointer-events-none disabled:opacity-50",
          className,
        )}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && !isDisabled) scrollToBottom();
        }}
        {...props}
      >
        {children ?? (
          <DefaultButtonBody
            text={label ?? mergedLabels.scrollToBottom}
            unreadCount={unreadCount}
            formatBadge={mergedLabels.unreadBadge}
          />
        )}
      </button>
    </div>
  );
};
