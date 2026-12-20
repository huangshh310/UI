/**
 * ActivityFeedBlock 的列表行、空态与标题栏部件。
 */
import { cn } from "@matt-ui/utils";
import { CheckCheck } from "lucide-react";
import { useId, type ReactNode } from "react";
import { Badge } from "../badge/index.js";
import { Button } from "../button/index.js";
import { CardDescription, CardHeader, CardTitle } from "../card/index.js";
import { EmptyState } from "../empty-state/index.js";
import type {
  ActivityFeedBlockItem,
  ActivityFeedBlockLabels,
  ActivityFeedVariant,
} from "./activity-feed-block.types.js";
import { ACTIVITY_CATEGORY_TONE } from "./activity-feed-block.variants.js";

interface FeedRowOptions {
  variant: ActivityFeedVariant;
  compact: boolean;
  labels: ActivityFeedBlockLabels;
  onMarkRead?: (item: ActivityFeedBlockItem) => void;
}

const FeedAvatar = ({ item, isTimeline }: { item: ActivityFeedBlockItem; isTimeline: boolean }) => (
  <div
    data-slot="activity-feed-avatar"
    className="relative flex flex-col items-center self-stretch"
  >
    <span
      className={cn(
        "relative z-10 mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-solid text-xs font-semibold",
        ACTIVITY_CATEGORY_TONE[item.category].nodeTone,
      )}
    >
      {item.initials}
      {item.unread && (
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-signal ring-2 ring-card"
        />
      )}
    </span>
    {isTimeline && (
      <span
        aria-hidden="true"
        className="mt-1.5 w-px flex-1 bg-border/80 group-last/feed:hidden dark:bg-white/10"
      />
    )}
  </div>
);

const FeedRowMeta = ({
  item,
  titleId,
  labels,
  onMarkRead,
}: Pick<FeedRowOptions, "labels" | "onMarkRead"> & {
  item: ActivityFeedBlockItem;
  titleId: string;
}) => (
  <div data-slot="activity-feed-meta" className="flex shrink-0 items-center gap-2">
    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{item.time}</span>
    {item.unread && onMarkRead && (
      <Button
        size="sm"
        variant="ghost"
        radius="pill"
        aria-describedby={titleId}
        onClick={() => onMarkRead(item)}
      >
        {labels.markRead}
      </Button>
    )}
  </div>
);

const FeedItemRow = ({
  item,
  variant,
  compact,
  labels,
  onMarkRead,
}: FeedRowOptions & { item: ActivityFeedBlockItem }) => {
  const titleId = useId();
  return (
    <div
      data-slot="activity-feed-item"
      className={cn(
        "group/feed flex flex-wrap items-start justify-between gap-3 border-b border-solid border-border/75 transition-colors last:border-b-0 hover:bg-secondary/35 dark:border-white/10 dark:hover:bg-secondary/25",
        compact ? "px-3.5 py-2.5" : "px-4 py-3.5",
        item.unread ? "bg-signal/[0.04] dark:bg-signal/[0.08]" : "bg-transparent",
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <FeedAvatar item={item} isTimeline={variant === "timeline"} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-foreground">{item.actor}</span>
            <Badge variant={ACTIVITY_CATEGORY_TONE[item.category].variant} size="sm">
              {labels[item.category]}
            </Badge>
            {item.unread && (
              <Badge variant="outline" size="sm" dot>
                {labels.unread}
              </Badge>
            )}
          </div>
          <p id={titleId} className="m-0 mt-1 text-sm font-medium text-foreground">
            {item.title}
          </p>
          <p className="m-0 mt-0.5 text-xs leading-relaxed text-muted-foreground">{item.detail}</p>
        </div>
      </div>
      <FeedRowMeta item={item} titleId={titleId} labels={labels} onMarkRead={onMarkRead} />
    </div>
  );
};

export const FeedList = ({
  items,
  emptyTitle,
  ...options
}: FeedRowOptions & { items: ActivityFeedBlockItem[]; emptyTitle: string }) => {
  if (items.length === 0) {
    return <EmptyState title={emptyTitle} description={options.labels.emptyDescription} />;
  }
  return (
    <div
      data-slot="activity-feed-list"
      className="overflow-hidden rounded-2xl border border-solid border-border/80 bg-card/60 dark:border-white/10"
    >
      {items.map((item) => (
        <FeedItemRow key={item.id} item={item} {...options} />
      ))}
    </div>
  );
};

interface FeedHeaderProps {
  title?: ReactNode;
  description?: ReactNode;
  /** 仅成功态传入：未读条目 */
  unreadItems?: ActivityFeedBlockItem[];
  labels: ActivityFeedBlockLabels;
  onMarkAllRead?: (items: ActivityFeedBlockItem[]) => void;
}

const UnreadBadge = ({ count, labels }: { count: number; labels: ActivityFeedBlockLabels }) => (
  <Badge variant={count > 0 ? "soft" : "success"} size="sm" dot>
    {count > 0 ? labels.unreadCount(count) : labels.allRead}
  </Badge>
);

export const FeedHeader = ({
  title,
  description,
  unreadItems,
  labels,
  onMarkAllRead,
}: FeedHeaderProps) => (
  <CardHeader
    data-slot="activity-feed-header"
    className="flex flex-col gap-3 border-b border-solid border-border/75 pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10"
  >
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {title && <CardTitle>{title}</CardTitle>}
        {unreadItems && <UnreadBadge count={unreadItems.length} labels={labels} />}
      </div>
      {description && <CardDescription className="mt-1">{description}</CardDescription>}
    </div>
    {unreadItems && onMarkAllRead && (
      <Button
        size="sm"
        variant="outline"
        radius="pill"
        disabled={unreadItems.length === 0}
        onClick={() => onMarkAllRead(unreadItems)}
      >
        <CheckCheck aria-hidden="true" className="size-3.5" />
        <span>{labels.markAllRead}</span>
      </Button>
    )}
  </CardHeader>
);
