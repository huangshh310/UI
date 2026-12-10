"use client";

/**
 * MessageScroller：聊天气泡/助手回复场景的滚动容器原语。
 * 贴底自动跟随内容增长，离开底部浮现归位按钮，滚动近顶锚定加载更早并按高度差补偿视觉位置。
 */
import { cn } from "@matt-ui/utils";
import { ArrowDown } from "lucide-react";
import { createContext, useContext } from "react";
import { useMessageScrollerCore } from "./message-scroller.commands.js";
import type {
  MessageScrollerButtonProps,
  MessageScrollerHandle,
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

const MessageScrollerCtx = createContext<MessageScrollerHandle | null>(null);

/** 必须在 MessageScroller 内部使用，否则视为编程错误直接抛错 */
export const useMessageScroller = (): MessageScrollerHandle => {
  const ctx = useContext(MessageScrollerCtx);
  if (!ctx) {
    throw new Error("useMessageScroller 必须在 <MessageScroller> 内部使用");
  }
  return ctx;
};

export const MessageScroller = (allProps: MessageScrollerProps) => {
  const { className, viewportClassName, header, footer, children, ...props } = allProps;
  const { viewportRef, contentRef, handleScroll, handle } = useMessageScrollerCore(allProps);

  return (
    <MessageScrollerCtx.Provider value={handle}>
      <div
        data-slot="message-scroller"
        className={cn(MESSAGE_SCROLLER_ROOT_CLASS, className)}
        {...props}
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
    </MessageScrollerCtx.Provider>
  );
};

export const MessageScrollerButton = ({
  label = "回到底部",
  className,
  onClick,
  children,
  ...props
}: MessageScrollerButtonProps) => {
  const { isAtBottom, unreadCount, scrollToBottom } = useMessageScroller();
  // 零高度 sticky 停靠条：不占布局空间，又让按钮相对视口漂浮而不是随内容滚走
  return (
    <div data-slot="message-scroller-button-dock" className={MESSAGE_SCROLLER_DOCK_CLASS}>
      <button
        type="button"
        data-slot="message-scroller-button"
        data-visible={!isAtBottom}
        className={cn(MESSAGE_SCROLLER_BUTTON_CLASS, className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) {
            scrollToBottom();
          }
        }}
        {...props}
      >
        {children ?? (
          <>
            <ArrowDown className="size-3.5" aria-hidden />
            <span>{label}</span>
            {unreadCount > 0 && (
              <span data-slot="message-scroller-badge" className={MESSAGE_SCROLLER_BADGE_CLASS}>
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </>
        )}
      </button>
    </div>
  );
};
