// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * NotificationStack：多张通知卡前后叠放，后排以缩小宽度与下移露出边缘。
 * 点关闭或操作按钮后，最前一张向右上滑出淡出，后排卡片在过渡中依次补位；
 * 全部关闭后显示空状态。后排卡片仅作深度暗示，不参与交互与朗读。
 */

import { cn } from "@/lib/utils";
import { ArrowUpRight, Bell, X } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

/** 徽章小胶囊按色调着色 */
export const NOTIFICATION_TONE_BADGE_CLASS: Record<NotificationStackTone, string> = {
  default: "bg-muted text-muted-foreground",
  success: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/16 dark:text-emerald-300",
  warning: "bg-amber-100 text-amber-800 dark:bg-amber-500/18 dark:text-amber-300",
  danger: "bg-rose-100 text-rose-700 dark:bg-rose-500/16 dark:text-rose-300",
};

/** 叠放深度对应的下移与缩放；第一张保持原样，后排以底部为轴心露出上下边缘 */
export const NOTIFICATION_DEPTH_STYLE = [
  { transform: "translateY(0) scale(1)", opacity: 1 },
  { transform: "translateY(10px) scale(0.95)", opacity: 0.7 },
  { transform: "translateY(20px) scale(0.9)", opacity: 0.4 },
  { transform: "translateY(28px) scale(0.86)", opacity: 0 },
] as const;

/** 关闭时的滑出姿态：向上轻移并向右滑出、淡出 */
export const NOTIFICATION_EXIT_STYLE = {
  transform: "translate(48px,-18px) scale(0.96)",
  opacity: 0,
} as const;

export const NOTIFICATION_STACK_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
/** 通知语义色调，决定徽章底色 */
export type NotificationStackTone = "default" | "success" | "warning" | "danger";

/** 单条通知 */
export interface NotificationStackItem {
  /** 稳定标识 */
  id: string;
  /** 标题 */
  title: string;
  /** 顶部小徽章文案，如「NEW」「NOTICE」 */
  badge?: string;
  /** 说明 */
  description?: ReactNode;
  /** 时间文案 */
  time?: string;
  /** 底部操作按钮文案；提供后渲染操作按钮 */
  actionLabel?: string;
  /** 提供后操作按钮渲染为链接 */
  actionHref?: string;
  /** 语义色调，默认 default */
  tone?: NotificationStackTone;
  /** 覆盖默认图标 */
  icon?: ReactNode;
}

export interface NotificationStackProps extends ComponentProps<"div"> {
  /** 通知列表，第一项显示在最前 */
  notifications: NotificationStackItem[];
  /** 最多同时渲染的卡片数，默认 3 */
  maxVisible?: number;
  /** 关闭某张卡片时触发 */
  onDismiss?: (id: string) => void;
  /** 点击卡片操作按钮时触发；按钮同时会关闭该卡片 */
  onAction?: (id: string) => void;
  /** 全部关闭后的空状态文案 */
  emptyLabel?: string;
}
/** 滑出动画时长；结束后才真正移除卡片 */
const EXIT_MS = 300;

const useNotificationStack = ({
  notifications,
  onDismiss,
  onAction,
}: {
  notifications: NotificationStackItem[];
  onDismiss?: (id: string) => void;
  onAction?: (id: string) => void;
}) => {
  const [items, setItems] = useState(notifications);
  const [exitingIds, setExitingIds] = useState<string[]>([]);
  const timers = useRef(new Map<string, number>());

  useEffect(
    () => () => {
      for (const timer of timers.current.values()) clearTimeout(timer);
    },
    [],
  );

  const dismiss = (id: string) => {
    if (exitingIds.includes(id)) return;
    setExitingIds((prev) => [...prev, id]);
    onDismiss?.(id);
    timers.current.set(
      id,
      setTimeout(() => {
        timers.current.delete(id);
        setItems((prev) => prev.filter((item) => item.id !== id));
        setExitingIds((prev) => prev.filter((item) => item !== id));
      }, EXIT_MS),
    );
  };

  const act = (id: string) => {
    onAction?.(id);
    dismiss(id);
  };

  return { items, exitingIds, dismiss, act };
};
/** 右上角像素棋盘格装饰，极浅、纯装饰 */
const CheckerDecor = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="pointer-events-none absolute top-2 right-2 size-6 text-foreground/6 dark:text-white/8"
  >
    {[0, 1, 2].map((row) =>
      [0, 1, 2].map((col) =>
        (row + col) % 2 === 0 ? (
          <rect
            key={`${row}-${col}`}
            x={col * 8}
            y={row * 8}
            width="8"
            height="8"
            fill="currentColor"
          />
        ) : null,
      ),
    )}
  </svg>
);

const NotificationAction = ({
  item,
  onAct,
}: {
  item: NotificationStackItem;
  onAct: () => void;
}) => {
  if (!item.actionLabel) return null;
  const actionClass = cn(
    "mt-1 inline-flex h-8 cursor-pointer items-center gap-1 self-start rounded-lg border border-solid border-border bg-card px-3 text-xs font-medium text-foreground no-underline shadow-sm transition-colors hover:bg-accent",
    NOTIFICATION_STACK_FOCUS_RING,
  );
  const content = (
    <>
      {item.actionLabel}
      {item.actionHref && <ArrowUpRight aria-hidden="true" className="size-3" />}
    </>
  );
  return item.actionHref ? (
    <a href={item.actionHref} onClick={onAct} className={actionClass}>
      {content}
    </a>
  ) : (
    <button type="button" onClick={onAct} className={actionClass}>
      {content}
    </button>
  );
};

const CardHeader = ({
  item,
  tone,
  front,
  onDismiss,
}: {
  item: NotificationStackItem;
  tone: NonNullable<NotificationStackItem["tone"]>;
  front: boolean;
  onDismiss: () => void;
}) => (
  <div className="flex items-start justify-between gap-2">
    <div className="flex min-w-0 items-center gap-2">
      {item.badge && (
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
            NOTIFICATION_TONE_BADGE_CLASS[tone],
          )}
        >
          {item.icon}
          {item.badge}
        </span>
      )}
      {item.time && (
        <span className="text-[10px] text-muted-foreground tabular-nums">{item.time}</span>
      )}
    </div>
    <button
      type="button"
      aria-label={`关闭通知：${item.title}`}
      tabIndex={front ? 0 : -1}
      onClick={onDismiss}
      className={cn(
        "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
        NOTIFICATION_STACK_FOCUS_RING,
      )}
    >
      <X aria-hidden="true" className="size-3.5" />
    </button>
  </div>
);

const CardBody = ({ item, front }: { item: NotificationStackItem; front: boolean }) => (
  <div role={front ? "status" : undefined} aria-live={front ? "polite" : undefined}>
    <p className="m-0 text-sm font-semibold text-foreground">{item.title}</p>
    {item.description && (
      <p className="m-0 mt-1 text-[13px] leading-relaxed text-muted-foreground">
        {item.description}
      </p>
    )}
  </div>
);

const NotificationCard = ({
  item,
  depth,
  exiting,
  total,
  onDismiss,
  onAct,
}: {
  item: NotificationStackItem;
  depth: number;
  exiting: boolean;
  total: number;
  onDismiss: () => void;
  onAct: () => void;
}) => {
  const front = depth === 0 && !exiting;
  const tone = item.tone ?? "default";
  const depthStyle = exiting
    ? NOTIFICATION_EXIT_STYLE
    : NOTIFICATION_DEPTH_STYLE[Math.min(depth, 3)];
  const style: CSSProperties = { ...depthStyle, zIndex: exiting ? total + 1 : total - depth };
  return (
    <article
      data-slot="notification-stack-item"
      data-depth={depth}
      aria-hidden={front ? undefined : true}
      inert={front ? undefined : true}
      style={style}
      className={cn(
        "relative col-start-1 row-start-1 flex w-full origin-bottom flex-col gap-2 overflow-hidden rounded-2xl border border-solid border-border bg-card p-4 shadow-sm transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none dark:border-white/10",
        !front && "pointer-events-none",
      )}
    >
      <CheckerDecor />
      <CardHeader item={item} tone={tone} front={front} onDismiss={onDismiss} />
      <CardBody item={item} front={front} />
      <NotificationAction item={item} onAct={onAct} />
    </article>
  );
};

const EmptyNotice = ({ emptyLabel }: { emptyLabel: string }) => (
  <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-dashed border-border/80 px-4 py-6 text-center dark:border-white/12">
    <Bell aria-hidden="true" className="size-4 text-muted-foreground" />
    <p className="m-0 text-[11px] text-muted-foreground">{emptyLabel}</p>
  </div>
);

export const NotificationStack = ({
  notifications,
  maxVisible = 3,
  onDismiss,
  onAction,
  emptyLabel = "没有新通知",
  className,
  ...props
}: NotificationStackProps) => {
  const { items, exitingIds, dismiss, act } = useNotificationStack({
    notifications,
    onDismiss,
    onAction,
  });

  const activeIds = items.filter((item) => !exitingIds.includes(item.id)).map((item) => item.id);
  const visible = items.slice(0, Math.min(4, Math.max(1, maxVisible)));

  return (
    <div data-slot="notification-stack" className={cn("relative w-full", className)} {...props}>
      {visible.length === 0 ? (
        <EmptyNotice emptyLabel={emptyLabel} />
      ) : (
        <div className="grid pb-7">
          {visible.map((item) => {
            const exiting = exitingIds.includes(item.id);
            const depth = exiting ? 0 : activeIds.indexOf(item.id);
            return (
              <NotificationCard
                key={item.id}
                item={item}
                depth={depth}
                exiting={exiting}
                total={visible.length}
                onDismiss={() => dismiss(item.id)}
                onAct={() => act(item.id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
