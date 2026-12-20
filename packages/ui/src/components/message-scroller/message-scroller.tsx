"use client";

/**
 * MessageScroller：聊天气泡/助手回复场景的滚动容器原语。
 * 贴底自动跟随内容增长，离开底部浮现归位按钮，滚动近顶锚定加载更早并按高度差补偿视觉位置。
 */
import { cn } from "@matt-ui/utils";
import { ArrowDown } from "lucide-react";
import { createContext, useContext, useMemo } from "react";
import { useMessageScrollerCore } from "./message-scroller.commands.js";
import type {
  MessageScrollerButtonProps,
  MessageScrollerHandle,
  MessageScrollerLabels,
  MessageScrollerProps,
} from "./message-scroller.types.js";
import {
  MESSAGE_SCROLLER_BADGE_CLASS,
  MESSAGE_SCROLLER_BUTTON_CLASS,
  MESSAGE_SCROLLER_CONTENT_CLASS,
  MESSAGE_SCROLLER_DOCK_CLASS,
  MESSAGE_SCROLLER_ROOT_CLASS,
  MESSAGE_SCROLLER_VIEWPORT_CLASS,
} from "./message-scroller.variants.js";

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
