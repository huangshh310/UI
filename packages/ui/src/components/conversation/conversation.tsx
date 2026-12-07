"use client";

/**
 * Conversation：支持贴底自动跟随、方向性边缘遮罩、固定头尾插槽与上滚解绑的流式对话滚动容器原语。
 * 流式输出时若视口处于底部则自动跟随，用户上滚阅读时立即解绑并浮现克制回到底部按钮。
 */
import { cn } from "@matt-ui/utils";
import { ArrowDown } from "lucide-react";
import { createContext, useContext, useMemo } from "react";
import {
  ConversationSlotBar,
  ConversationViewport,
  useStickToBottom,
} from "./conversation-scroll.js";
import type {
  ConversationContentProps,
  ConversationContextValue,
  ConversationEmptyStateProps,
  ConversationProps,
  ConversationScrollButtonProps,
} from "./conversation.types.js";
import {
  conversationContentVariants,
  conversationEmptyTitleVariants,
  conversationEmptyVariants,
  conversationRootVariants,
  conversationScrollButtonVariants,
} from "./conversation.variants.js";

const ConversationCtx = createContext<ConversationContextValue>({
  isAtBottom: true,
  isAtTop: true,
  isScrollable: false,
  unreadCount: 0,
  scrollToBottom: () => {},
});

export const useConversation = () => useContext(ConversationCtx);

export const Conversation = ({
  variant = "minimal",
  fadeEdges = false,
  bottomThreshold = 36,
  autoScrollOnMount = true,
  unreadCount = 0,
  header,
  footer,
  onAtBottomChange,
  className,
  children,
  ...props
}: ConversationProps) => {
  const stick = useStickToBottom(bottomThreshold, autoScrollOnMount, onAtBottomChange);
  const { isAtBottom, isAtTop, isScrollable, scrollToBottom } = stick;
  const ctxValue = useMemo(
    () => ({ isAtBottom, isAtTop, isScrollable, unreadCount, scrollToBottom }),
    [isAtBottom, isAtTop, isScrollable, unreadCount, scrollToBottom],
  );

  return (
    <ConversationCtx.Provider value={ctxValue}>
      <div
        data-slot="conversation"
        data-variant={variant}
        data-at-bottom={String(isAtBottom)}
        className={cn(conversationRootVariants({ variant }), className)}
        {...props}
      >
        <ConversationSlotBar slot="header" content={header} />
        <ConversationViewport
          viewportRef={stick.viewportRef}
          contentRef={stick.contentRef}
          fadeEdges={fadeEdges}
          variant={variant}
          isScrollable={isScrollable}
          isAtTop={isAtTop}
          isAtBottom={isAtBottom}
          onScroll={stick.handleScroll}
        >
          {children}
        </ConversationViewport>
        <ConversationSlotBar slot="footer" content={footer} />
      </div>
    </ConversationCtx.Provider>
  );
};

export const ConversationContent = ({
  size = "md",
  className,
  children,
  ...props
}: ConversationContentProps) => (
  <div
    role="log"
    data-slot="conversation-content"
    className={cn(conversationContentVariants({ size }), className)}
    {...props}
  >
    {children}
  </div>
);

export const ConversationEmptyState = ({
  icon,
  badge,
  title = "今天想一起构建什么？",
  description,
  size = "md",
  align = "center",
  className,
  children,
  ...props
}: ConversationEmptyStateProps) => (
  <div
    data-slot="conversation-empty-state"
    data-align={align}
    className={cn(conversationEmptyVariants({ size, align }), className)}
    {...props}
  >
    {icon && (
      <span className="inline-flex size-10 items-center justify-center rounded-xl border border-solid border-border bg-card text-foreground shadow-xs dark:border-white/10 dark:bg-white/[0.06]">
        {icon}
      </span>
    )}
    {badge && (
      <span className="inline-flex items-center gap-2 font-mono text-[11px] font-medium tracking-wide text-muted-foreground">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
        <span>{badge}</span>
      </span>
    )}
    <div className={cn("flex max-w-lg flex-col gap-1.5", align === "center" && "items-center")}>
      <p className={conversationEmptyTitleVariants({ size })}>{title}</p>
      {description && (
        <p className="m-0 text-[13.5px] leading-relaxed text-muted-foreground">{description}</p>
      )}
    </div>
    {children && <div className="mt-4 w-full">{children}</div>}
  </div>
);

const UnreadBadge = ({ count, floating }: { count: number; floating?: boolean }) =>
  count > 0 ? (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex min-w-4.5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 font-mono text-[10px] leading-none font-semibold text-primary-foreground tabular-nums",
        floating && "pointer-events-none absolute -top-1.5 -right-1.5 shadow-xs",
      )}
    >
      {count}
    </span>
  ) : null;

export const ConversationScrollButton = ({
  variant = "pill",
  label = "回到底部",
  forceVisible = false,
  className,
  onClick,
  ...props
}: ConversationScrollButtonProps) => {
  const { isAtBottom, unreadCount, scrollToBottom } = useConversation();
  if (isAtBottom && !forceVisible) return null;

  const ariaLabel = unreadCount > 0 ? `${label}（${unreadCount} 条新消息）` : label;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-4">
      <div className="relative inline-flex">
        <button
          type="button"
          aria-label={ariaLabel}
          data-slot="conversation-scroll-button"
          data-variant={variant}
          onClick={(event) => {
            scrollToBottom("smooth");
            onClick?.(event);
          }}
          className={cn(conversationScrollButtonVariants({ variant }), className)}
          {...props}
        >
          <ArrowDown aria-hidden="true" className="size-3.5 text-foreground" />
          {variant === "pill" && (
            <>
              <span>{label}</span>
              <UnreadBadge count={unreadCount} />
            </>
          )}
        </button>
        {variant === "icon" && <UnreadBadge count={unreadCount} floating />}
      </div>
    </div>
  );
};
