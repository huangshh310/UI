// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * Conversation：支持贴底自动跟随、方向性边缘遮罩、固定头尾插槽与上滚解绑的流式对话滚动容器原语。
 * 流式输出时若视口处于底部则自动跟随，用户上滚阅读时立即解绑并浮现克制回到底部按钮。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { ArrowDown } from "lucide-react";
import {
  createContext,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export const CONVERSATION_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

export const conversationRootVariants = cva(
  "relative flex min-h-0 w-full flex-col overflow-hidden",
  {
    variants: {
      variant: {
        minimal: "bg-transparent",
        surface:
          "rounded-[24px] border border-solid border-border bg-card shadow-[0_14px_38px_-22px_rgba(15,23,42,0.14),0_1px_2px_rgba(15,23,42,0.04)] dark:border-white/10 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_20px_48px_-22px_rgba(0,0,0,0.72)]",
        glass:
          "rounded-[24px] border border-solid border-border/85 bg-card/82 shadow-[0_16px_42px_-22px_rgba(15,23,42,0.16)] backdrop-blur-xl dark:border-white/12 dark:bg-card/72 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_20px_48px_-22px_rgba(0,0,0,0.74)]",
      },
    },
    defaultVariants: {
      variant: "minimal",
    },
  },
);

export const conversationFadeVariants = cva(
  "pointer-events-none absolute inset-x-0 z-10 h-14 transition-opacity duration-(--ui-duration-normal)",
  {
    variants: {
      edge: {
        top: "top-0 bg-gradient-to-b to-transparent",
        bottom: "bottom-0 bg-gradient-to-t to-transparent",
      },
      surface: {
        minimal: "from-background via-background/85",
        surface: "from-card via-card/85",
        glass: "from-card via-card/85",
      },
      visible: {
        true: "opacity-100",
        false: "opacity-0",
      },
    },
    defaultVariants: {
      edge: "top",
      surface: "minimal",
      visible: false,
    },
  },
);

export const conversationContentVariants = cva("mx-auto flex w-full flex-1 flex-col", {
  variants: {
    size: {
      sm: "max-w-xl gap-4 px-4 py-4",
      md: "max-w-2xl gap-5 px-5 py-5",
      lg: "max-w-3xl gap-6 px-6 py-6",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export const conversationEmptyVariants = cva("my-auto flex w-full flex-col justify-center", {
  variants: {
    size: {
      sm: "gap-2.5 py-5",
      md: "gap-3 py-8",
      lg: "gap-4 py-12",
    },
    align: {
      center: "items-center text-center",
      left: "items-start text-left",
    },
  },
  defaultVariants: {
    size: "md",
    align: "center",
  },
});

export const conversationEmptyTitleVariants = cva(
  "m-0 font-sans font-semibold tracking-[-0.03em] text-foreground",
  {
    variants: {
      size: {
        sm: "text-lg leading-snug",
        md: "text-[24px] leading-[1.22] sm:text-[26px]",
        lg: "text-[28px] leading-[1.18] sm:text-[32px]",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export const conversationScrollButtonVariants = cva(
  `pointer-events-auto inline-flex cursor-pointer items-center justify-center rounded-full border border-solid border-border bg-popover/95 font-sans text-xs font-medium text-popover-foreground shadow-[0_8px_24px_-8px_rgba(15,23,42,0.22),0_2px_6px_-2px_rgba(15,23,42,0.08)] backdrop-blur-md transition-[transform,border-color,background-color,box-shadow] duration-(--ui-duration-fast) hover:-translate-y-0.5 hover:border-foreground/22 hover:bg-popover active:translate-y-0 dark:border-white/14 dark:shadow-[0_14px_30px_-8px_rgba(0,0,0,0.72)] dark:hover:border-white/24 ${CONVERSATION_FOCUS_RING}`,
  {
    variants: {
      variant: {
        pill: "h-8 gap-1.5 px-3.5",
        icon: "relative size-8.5",
      },
    },
    defaultVariants: {
      variant: "pill",
    },
  },
);
export type ConversationVariant = "minimal" | "surface" | "glass";
export type ConversationContentSize = "sm" | "md" | "lg";
export type ConversationEmptyStateSize = "sm" | "md" | "lg";
export type ConversationEmptyStateAlign = "center" | "left";
export type ConversationScrollButtonVariant = "pill" | "icon";

export interface ConversationContextValue {
  isAtBottom: boolean;
  isAtTop: boolean;
  isScrollable: boolean;
  unreadCount: number;
  scrollToBottom: (behavior?: ScrollBehavior) => void;
}

export interface ConversationProps extends HTMLAttributes<HTMLDivElement> {
  /** 外观风格：minimal 无框容器、surface 抬升卡片画布、glass 毛玻璃容器，默认 minimal */
  variant?: ConversationVariant;
  /** 是否在视口存在溢出时按方向智能叠加边缘渐变遮罩，默认 false */
  fadeEdges?: boolean;
  /** 判定贴底的像素阈值，默认 36 */
  bottomThreshold?: number;
  /** 初始挂载存在溢出时是否自动定位到底部，默认 true */
  autoScrollOnMount?: boolean;
  /** 用户上滚离开底部期间新增的未读回合数，默认 0 */
  unreadCount?: number;
  /** 固定在滚动视口顶部的头部插槽（如会话标题、状态或模型信息） */
  header?: ReactNode;
  /** 固定在滚动视口底部的尾部插槽（如对话输入栏或快捷追问条） */
  footer?: ReactNode;
  /** 贴底状态变化回调 */
  onAtBottomChange?: (atBottom: boolean) => void;
}

export interface ConversationContentProps extends HTMLAttributes<HTMLDivElement> {
  /** 内容区阅读宽度与排版间距密度，默认 md */
  size?: ConversationContentSize;
}

export interface ConversationEmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** 可选视觉标志（仅在传入时渲染，留空以保持极简排版焦点） */
  icon?: ReactNode;
  /** 可选顶部细小眉标（如当前模型或工作区分支） */
  badge?: ReactNode;
  /** 欢迎主标题 */
  title?: ReactNode;
  /** 可选辅助引导说明 */
  description?: ReactNode;
  /** 留白与标题尺度，默认 md */
  size?: ConversationEmptyStateSize;
  /** 对齐方式：center 居中引导（默认）、left 编辑式左对齐 */
  align?: ConversationEmptyStateAlign;
}

export interface ConversationScrollButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** 按钮外观：pill 胶囊文案按钮、icon 极简圆形悬浮按钮，默认 pill */
  variant?: ConversationScrollButtonVariant;
  /** 按钮文案，默认「回到底部」 */
  label?: string;
  /** 强制展示开关（用于受控预览），未传时仅在离开底部后显示 */
  forceVisible?: boolean;
}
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

const useStickToBottom = (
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

const ConversationSlotBar = ({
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

const ConversationViewport = ({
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
  const { viewportRef, isAtBottom, isAtTop, isScrollable, scrollToBottom, handleScroll } =
    useStickToBottom(bottomThreshold, autoScrollOnMount, onAtBottomChange);

  return (
    <ConversationCtx.Provider
      value={{ isAtBottom, isAtTop, isScrollable, unreadCount, scrollToBottom }}
    >
      <div
        data-slot="conversation"
        data-variant={variant}
        data-at-bottom={String(isAtBottom)}
        className={cn(conversationRootVariants({ variant }), className)}
        {...props}
      >
        <ConversationSlotBar slot="header" content={header} />
        <ConversationViewport
          viewportRef={viewportRef}
          fadeEdges={fadeEdges}
          variant={variant}
          isScrollable={isScrollable}
          isAtTop={isAtTop}
          isAtBottom={isAtBottom}
          onScroll={handleScroll}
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
    aria-live="polite"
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
