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

const useViewportObservers = (
  viewportRef: RefObject<HTMLDivElement | null>,
  atBottomRef: RefObject<boolean>,
  autoScrollOnMount: boolean,
  syncEdges: (el: HTMLElement) => void,
) => {
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    if (autoScrollOnMount && el.scrollHeight > el.clientHeight) el.scrollTop = el.scrollHeight;
    syncEdges(el);

    const handleGrowth = () => {
      if (atBottomRef.current) el.scrollTo?.({ top: el.scrollHeight, behavior: "auto" });
      syncEdges(el);
    };

    const mutationObserver =
      typeof MutationObserver === "undefined" ? null : new MutationObserver(handleGrowth);
    mutationObserver?.observe(el, { childList: true, subtree: true, characterData: true });

    const resizeObserver =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(handleGrowth);
    resizeObserver?.observe(el);

    return () => {
      mutationObserver?.disconnect();
      resizeObserver?.disconnect();
    };
  }, [autoScrollOnMount, atBottomRef, syncEdges, viewportRef]);
};

export const useStickToBottom = (
  bottomThreshold: number,
  autoScrollOnMount: boolean,
  onAtBottomChange?: (atBottom: boolean) => void,
) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ isAtBottom: true, isAtTop: true, isScrollable: false });
  const atBottomRef = useRef(true);

  const syncEdges = useCallback(
    (el: HTMLElement) => {
      const next = readScrollEdges(el, bottomThreshold);
      if (atBottomRef.current !== next.isAtBottom) {
        atBottomRef.current = next.isAtBottom;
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
      const el = viewportRef.current;
      if (!el) return;
      el.scrollTo?.({ top: el.scrollHeight, behavior });
      if (!atBottomRef.current) {
        atBottomRef.current = true;
        onAtBottomChange?.(true);
      }
      setEdges((prev) => ({ ...prev, isAtBottom: true }));
    },
    [onAtBottomChange],
  );

  useViewportObservers(viewportRef, atBottomRef, autoScrollOnMount, syncEdges);

  const handleScroll = useCallback(() => {
    if (viewportRef.current) syncEdges(viewportRef.current);
  }, [syncEdges]);

  return { viewportRef, ...edges, scrollToBottom, handleScroll };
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
  fadeEdges,
  variant,
  isScrollable,
  isAtTop,
  isAtBottom,
  onScroll,
  children,
}: {
  viewportRef: RefObject<HTMLDivElement | null>;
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
      data-slot="conversation-viewport"
      onScroll={onScroll}
      className="flex min-h-0 flex-1 flex-col overflow-y-auto scroll-smooth"
    >
      {children}
    </div>
    {fadeEdges && (
      <ConversationFadeMask edge="bottom" variant={variant} visible={isScrollable && !isAtBottom} />
    )}
  </div>
);
