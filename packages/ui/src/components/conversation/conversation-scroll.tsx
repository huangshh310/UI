"use client";

/**
 * Conversation 内部滚动状态机与方向性边缘遮罩视口部件。
 */
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import type { ConversationVariant } from "./conversation.types.js";
import { conversationFadeVariants } from "./conversation.variants.js";

const readScrollEdges = (el: HTMLElement, threshold: number) => {
  const overflow = el.scrollHeight - el.clientHeight;
  const isScrollable = overflow > 4;
  return {
    isScrollable,
    isAtTop: !isScrollable || el.scrollTop <= 8,
    isAtBottom: !isScrollable || overflow - el.scrollTop <= threshold,
  };
};

interface StickState {
  atBottom: boolean;
  lastScrollTop: number;
  programmatic: boolean;
  programmaticTimer: number | null;
}

const useViewportObservers = (
  viewportRef: RefObject<HTMLDivElement | null>,
  contentRef: RefObject<HTMLDivElement | null>,
  stateRef: RefObject<StickState>,
  autoScrollOnMount: boolean,
  syncEdges: (el: HTMLElement, detectUpward?: boolean) => void,
) => {
  useEffect(() => {
    const el = viewportRef.current;
    const state = stateRef.current;
    if (!el) return;
    if (autoScrollOnMount && el.scrollHeight > el.clientHeight) el.scrollTop = el.scrollHeight;
    state.lastScrollTop = el.scrollTop;
    syncEdges(el, false);

    const handleGrowth = () => {
      if (state.atBottom && !state.programmatic) {
        el.scrollTo?.({ top: el.scrollHeight, behavior: "auto" });
        state.lastScrollTop = el.scrollTop;
      }
      syncEdges(el, false);
    };

    const mo = typeof MutationObserver === "undefined" ? null : new MutationObserver(handleGrowth);
    mo?.observe(el, { childList: true, subtree: true, characterData: true });
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(handleGrowth);
    ro?.observe(el);
    if (contentRef.current) ro?.observe(contentRef.current);

    return () => {
      mo?.disconnect();
      ro?.disconnect();
      if (state.programmaticTimer !== null) {
        window.clearTimeout(state.programmaticTimer);
        state.programmaticTimer = null;
      }
    };
  }, [autoScrollOnMount, contentRef, stateRef, syncEdges, viewportRef]);
};

const resolveNextEdges = (
  el: HTMLElement,
  state: StickState,
  bottomThreshold: number,
  detectUpward: boolean,
) => {
  const currentTop = el.scrollTop;
  const scrolledUp = detectUpward && currentTop < state.lastScrollTop - 1;
  state.lastScrollTop = currentTop;
  const raw = readScrollEdges(el, bottomThreshold);
  if (state.programmatic) {
    if (!scrolledUp) {
      if (raw.isAtBottom) state.programmatic = false;
      return { ...raw, isAtBottom: true, lockKeep: true };
    }
    state.programmatic = false;
  }
  const next = scrolledUp && raw.isScrollable ? { ...raw, isAtBottom: false } : raw;
  return { ...next, lockKeep: false };
};

const runScrollToBottom = (
  el: HTMLDivElement | null,
  state: StickState,
  behavior: ScrollBehavior,
  onAtBottomChange?: (atBottom: boolean) => void,
) => {
  if (!el) return;
  if (state.programmaticTimer !== null) window.clearTimeout(state.programmaticTimer);
  if (behavior === "smooth") {
    state.programmatic = true;
    state.programmaticTimer = window.setTimeout(() => {
      state.programmatic = false;
      state.programmaticTimer = null;
    }, 600);
  }
  el.scrollTo?.({ top: el.scrollHeight, behavior });
  if (!state.atBottom) {
    state.atBottom = true;
    onAtBottomChange?.(true);
  }
};

export const useStickToBottom = (
  bottomThreshold: number,
  autoScrollOnMount: boolean,
  onAtBottomChange?: (atBottom: boolean) => void,
) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ isAtBottom: true, isAtTop: true, isScrollable: false });
  const stateRef = useRef<StickState>({
    atBottom: true,
    lastScrollTop: 0,
    programmatic: false,
    programmaticTimer: null,
  });

  const syncEdges = useCallback(
    (el: HTMLElement, detectUpward = false) => {
      const state = stateRef.current;
      const { lockKeep, ...next } = resolveNextEdges(el, state, bottomThreshold, detectUpward);
      if (!lockKeep && state.atBottom !== next.isAtBottom) {
        state.atBottom = next.isAtBottom;
        onAtBottomChange?.(next.isAtBottom);
      }
      setEdges((prev) =>
        prev.isAtBottom === next.isAtBottom &&
        prev.isAtTop === next.isAtTop &&
        prev.isScrollable === next.isScrollable
          ? prev
          : next,
      );
    },
    [bottomThreshold, onAtBottomChange],
  );

  const scrollToBottom = useCallback(
    (behavior: ScrollBehavior = "smooth") => {
      runScrollToBottom(viewportRef.current, stateRef.current, behavior, onAtBottomChange);
      setEdges((prev) => ({ ...prev, isAtBottom: true }));
    },
    [onAtBottomChange],
  );

  useViewportObservers(viewportRef, contentRef, stateRef, autoScrollOnMount, syncEdges);
  const handleScroll = useCallback(() => {
    if (viewportRef.current) syncEdges(viewportRef.current, true);
  }, [syncEdges]);

  return { viewportRef, contentRef, ...edges, scrollToBottom, handleScroll };
};

const ConversationFadeMask = ({
  edge,
  variant,
  visible,
}: {
  edge: "top" | "bottom";
  variant: ConversationVariant;
  visible: boolean;
}) => (
  <div
    aria-hidden="true"
    data-slot={`conversation-fade-${edge}`}
    data-visible={visible ? "true" : "false"}
    className={conversationFadeVariants({ edge, surface: variant, visible })}
  />
);

const SLOT_BAR_CLASSES = {
  header: "shrink-0 border-b border-solid border-border/80 px-4 py-3 dark:border-white/8",
  footer: "shrink-0 border-t border-solid border-border/80 px-3.5 py-3 dark:border-white/8",
} as const;

export const ConversationSlotBar = ({
  slot,
  content,
}: {
  slot: "header" | "footer";
  content?: ReactNode;
}) =>
  content ? (
    <div data-slot={`conversation-${slot}`} className={SLOT_BAR_CLASSES[slot]}>
      {content}
    </div>
  ) : null;

export const ConversationViewport = ({
  viewportRef,
  contentRef,
  fadeEdges,
  variant,
  isScrollable,
  isAtTop,
  isAtBottom,
  onScroll,
  children,
}: {
  viewportRef: RefObject<HTMLDivElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
  fadeEdges: boolean;
  variant: ConversationVariant;
  isScrollable: boolean;
  isAtTop: boolean;
  isAtBottom: boolean;
  onScroll: () => void;
  children: ReactNode;
}) => (
  <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
    {fadeEdges && (
      <ConversationFadeMask edge="top" variant={variant} visible={isScrollable && !isAtTop} />
    )}
    <div
      ref={viewportRef}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WCAG scrollable-region-focusable 要求滚动容器支持键盘聚焦
      tabIndex={0}
      data-slot="conversation-viewport"
      onScroll={onScroll}
      className="flex min-h-0 flex-1 flex-col overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <div ref={contentRef} className="flex min-h-full flex-col">
        {children}
      </div>
    </div>
    {fadeEdges && (
      <ConversationFadeMask edge="bottom" variant={variant} visible={isScrollable && !isAtBottom} />
    )}
  </div>
);
