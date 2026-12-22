"use client";

/**
 * NotificationStack：多张通知卡前后叠放，后排以缩小宽度与下移露出边缘。
 * 通知数据由使用者提供（data，可经 adapter 转换），卡片列表始终跟随 data；
 * 点关闭或操作按钮后，最前一张向右上滑出淡出，后排卡片在过渡中依次补位；
 * 全部关闭或无数据时进入空态，另支持加载与错误态。后排卡片仅作深度暗示，不参与交互与朗读。
 */
import { cn } from "@matt-ui/utils";
import { ArrowUpRight, Bell, X } from "lucide-react";
import { useMemo, type CSSProperties } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { DEFAULT_NOTIFICATION_STACK_LABELS } from "./notification-stack.model.js";
import type {
  NotificationStackItem,
  NotificationStackLabels,
  NotificationStackProps,
} from "./notification-stack.types.js";
import {
  NOTIFICATION_DEPTH_STYLE,
  NOTIFICATION_EXIT_STYLE,
  NOTIFICATION_STACK_FOCUS_RING,
  NOTIFICATION_TONE_BADGE_CLASS,
} from "./notification-stack.variants.js";
import { useNotificationStack } from "./use-notification-stack.js";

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
  onAct?: () => void;
}) => {
  // 未提供链接也未提供 onAction 时，操作按钮没有业务出口，不渲染
  if (!item.actionLabel || (!item.actionHref && !onAct)) return null;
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
  dismissLabel,
  onDismiss,
}: {
  item: NotificationStackItem;
  tone: NonNullable<NotificationStackItem["tone"]>;
  front: boolean;
  dismissLabel: string;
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
      aria-label={dismissLabel}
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
  labels,
  onDismiss,
  onAct,
}: {
  item: NotificationStackItem;
  depth: number;
  exiting: boolean;
  total: number;
  labels: NotificationStackLabels;
  onDismiss: () => void;
  onAct?: () => void;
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
        "relative col-start-1 row-start-1 flex w-full origin-bottom flex-col gap-2 overflow-hidden rounded-2xl border border-solid border-border bg-card p-4 shadow-sm transition-[transform,opacity] duration-(--ui-duration-slow) ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none dark:border-white/10",
        !front && "pointer-events-none",
      )}
    >
      <CheckerDecor />
      <CardHeader
        item={item}
        tone={tone}
        front={front}
        dismissLabel={labels.dismiss(item.title)}
        onDismiss={onDismiss}
      />
      <CardBody item={item} front={front} />
      <NotificationAction item={item} onAct={onAct} />
    </article>
  );
};

const EmptyNotice = ({ label }: { label: string }) => (
  <div
    data-slot="notification-stack-empty"
    className="box-border flex w-full flex-col items-center gap-1.5 rounded-2xl border border-dashed border-border/80 px-4 py-6 text-center dark:border-white/12"
  >
    <Bell aria-hidden="true" className="size-4 text-muted-foreground" />
    <p className="m-0 text-[11px] text-muted-foreground">{label}</p>
  </div>
);

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: NotificationStackProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    maxVisible: _maxVisible,
    dismissedIds: _dismissedIds,
    defaultDismissedIds: _defaultDismissedIds,
    onDismissedIdsChange: _onDismissedIdsChange,
    onDismiss: _onDismiss,
    onAction: _onAction,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

export function NotificationStack<TSource = NotificationStackItem[]>(
  props: NotificationStackProps<TSource>,
) {
  const data = useAdaptedData(props);
  const labels = useMemo(
    () => ({ ...DEFAULT_NOTIFICATION_STACK_LABELS, ...props.labels }),
    [props.labels],
  );
  const { items, exitingIds, dismiss, act } = useNotificationStack({ ...props, data });
  const status = resolveDataStatus(props.status, items.length === 0);
  const activeIds = items.filter((item) => !exitingIds.includes(item.id)).map((item) => item.id);
  const visible = items.slice(0, Math.min(4, Math.max(1, props.maxVisible ?? 3)));

  return (
    <div
      data-slot="notification-stack"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn("relative w-full", props.className)}
      {...nativeDivProps(props)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState ?? <EmptyNotice label={labels.empty} />}
        errorState={props.errorState}
        labels={labels}
      >
        <div data-slot="notification-stack-cards" className="grid pb-7">
          {visible.map((item) => {
            const exiting = exitingIds.includes(item.id);
            return (
              <NotificationCard
                key={item.id}
                item={item}
                depth={exiting ? 0 : activeIds.indexOf(item.id)}
                exiting={exiting}
                total={visible.length}
                labels={labels}
                onDismiss={() => dismiss(item.id)}
                onAct={props.onAction || item.actionHref ? () => act(item.id) : undefined}
              />
            );
          })}
        </div>
      </DataState>
    </div>
  );
}
