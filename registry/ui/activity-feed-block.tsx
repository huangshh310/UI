// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ActivityFeedBlock：由 Card、Tabs、Badge 与 Button 组合的通知中心与审计动态流区块。
 * 动态数据由使用者提供（data，可经 adapter 转换），已读等业务动作只经回调交给使用者处理。
 */

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { EmptyState } from "@/components/ui/empty-state";
import { Tabs } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { CheckCheck } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useMemo } from "react";

/** 分类的徽章变体与头像节点色调 */
export const ACTIVITY_CATEGORY_TONE: Record<
  ActivityCategory,
  { variant: "soft" | "warning" | "outline"; nodeTone: string }
> = {
  deploy: {
    variant: "soft",
    nodeTone: "border-transparent bg-signal/12 text-info dark:bg-signal/20",
  },
  security: {
    variant: "warning",
    nodeTone: "border-amber-600/30 bg-amber-500/12 text-amber-900 dark:text-amber-200",
  },
  team: {
    variant: "outline",
    nodeTone: "border-border/80 bg-secondary text-foreground dark:border-white/12",
  },
};
export type ActivityCategory = "deploy" | "security" | "team";

export type ActivityFeedVariant = "timeline" | "list";

/** 分类页签：全部、未读与三个业务分类 */
export type ActivityFeedTab = "all" | "unread" | ActivityCategory;

/** 单条动态：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface ActivityFeedBlockItem {
  id: string;
  /** 动态发起人 */
  actor: string;
  /** 头像位显示的缩写 */
  initials: string;
  title: string;
  detail: string;
  /** 已格式化的时间文本 */
  time: string;
  category: ActivityCategory;
  unread?: boolean;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ActivityFeedBlockLabels extends DataStateLabels {
  tabAll: string;
  tabUnread: string;
  deploy: string;
  security: string;
  team: string;
  /** 条目上的未读徽章 */
  unread: string;
  markRead: string;
  markAllRead: string;
  unreadCount: (count: number) => string;
  allRead: string;
  emptyUnread: string;
  emptyDeploy: string;
  emptySecurity: string;
  emptyTeam: string;
  /** 分类页签空态的补充说明 */
  emptyDescription: string;
}

export interface ActivityFeedBlockBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  /** 区块标题 */
  title?: ReactNode;
  /** 区块副标题 */
  description?: ReactNode;
  /** 列表展示变体：时间线或平铺列表 */
  variant?: ActivityFeedVariant;
  /** 是否使用紧凑密度 */
  compact?: boolean;
  /** 受控的当前分类页签 */
  tab?: ActivityFeedTab;
  /** 非受控的初始分类页签 */
  defaultTab?: ActivityFeedTab;
  /** 切换分类页签时触发 */
  onTabChange?: (tab: ActivityFeedTab) => void;
  /** 单条标为已读；未提供时不渲染单条已读按钮 */
  onMarkRead?: (item: ActivityFeedBlockItem) => void;
  /** 全部标为已读，回调当前全部未读条目；未提供时不渲染该按钮 */
  onMarkAllRead?: (items: ActivityFeedBlockItem[]) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<ActivityFeedBlockLabels>;
}

export type ActivityFeedBlockProps<TSource = ActivityFeedBlockItem[]> = ActivityFeedBlockBaseProps &
  DataSourceProps<ActivityFeedBlockItem[], TSource>;
export const DEFAULT_ACTIVITY_FEED_BLOCK_LABELS: ActivityFeedBlockLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无工作区动态",
  tabAll: "全部",
  tabUnread: "未读",
  deploy: "部署",
  security: "安全",
  team: "团队",
  unread: "未读",
  markRead: "标为已读",
  markAllRead: "全部已读",
  unreadCount: (count) => `${count} 条未读`,
  allRead: "已全部阅读",
  emptyUnread: "暂无未读通知",
  emptyDeploy: "暂无部署动态",
  emptySecurity: "暂无安全事件",
  emptyTeam: "暂无团队动态",
  emptyDescription: "有新事件时会出现在这里。",
};

const ACTIVITY_FEED_TABS: readonly ActivityFeedTab[] = [
  "all",
  "unread",
  "deploy",
  "security",
  "team",
];

const isActivityFeedTab = (value: string): value is ActivityFeedTab =>
  ACTIVITY_FEED_TABS.some((tab) => tab === value);

interface ActivityTabGroup {
  value: ActivityFeedTab;
  label: string;
  badge?: string;
  list: ActivityFeedBlockItem[];
  empty: string;
}

/** 按页签拆分条目；全部与未读页签带计数徽章 */
const buildActivityTabGroups = (
  items: ActivityFeedBlockItem[],
  labels: ActivityFeedBlockLabels,
): ActivityTabGroup[] => {
  const unread = items.filter((item) => item.unread);
  const byCategory = (category: ActivityFeedBlockItem["category"]) =>
    items.filter((item) => item.category === category);
  return [
    {
      value: "all",
      label: labels.tabAll,
      badge: String(items.length),
      list: items,
      empty: labels.empty,
    },
    {
      value: "unread",
      label: labels.tabUnread,
      badge: String(unread.length),
      list: unread,
      empty: labels.emptyUnread,
    },
    {
      value: "deploy",
      label: labels.deploy,
      list: byCategory("deploy"),
      empty: labels.emptyDeploy,
    },
    {
      value: "security",
      label: labels.security,
      list: byCategory("security"),
      empty: labels.emptySecurity,
    },
    { value: "team", label: labels.team, list: byCategory("team"), empty: labels.emptyTeam },
  ];
};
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

const FeedList = ({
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

const FeedHeader = ({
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
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: ActivityFeedBlockProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    description: _description,
    variant: _variant,
    compact: _compact,
    tab: _tab,
    defaultTab: _defaultTab,
    onTabChange: _onTabChange,
    onMarkRead: _onMarkRead,
    onMarkAllRead: _onMarkAllRead,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface FeedTabsProps<TSource> {
  props: ActivityFeedBlockProps<TSource>;
  items: ActivityFeedBlockItem[];
  labels: ActivityFeedBlockLabels;
}

function FeedTabs<TSource>({ props, items, labels }: FeedTabsProps<TSource>) {
  const options = {
    variant: props.variant ?? "timeline",
    compact: props.compact ?? false,
    labels,
    onMarkRead: props.onMarkRead,
  };
  const tabs = buildActivityTabGroups(items, labels).map(({ list, empty, ...tab }) => ({
    ...tab,
    content: <FeedList items={list} emptyTitle={empty} {...options} />,
  }));
  return (
    <Tabs
      items={tabs}
      value={props.tab}
      defaultValue={props.defaultTab ?? "all"}
      onValueChange={(value) => {
        if (isActivityFeedTab(value)) props.onTabChange?.(value);
      }}
      variant="pill"
    />
  );
}

const NO_ITEMS: ActivityFeedBlockItem[] = [];

export function ActivityFeedBlock<TSource = ActivityFeedBlockItem[]>(
  props: ActivityFeedBlockProps<TSource>,
) {
  const items = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !items?.length);
  const labels = useMemo(
    () => ({ ...DEFAULT_ACTIVITY_FEED_BLOCK_LABELS, ...props.labels }),
    [props.labels],
  );
  const settled = useMemo(
    () => (status === "success" ? (items ?? NO_ITEMS) : undefined),
    [status, items],
  );
  const unreadItems = useMemo(() => settled?.filter((item) => item.unread), [settled]);

  return (
    <Card
      data-slot="activity-feed-block"
      data-variant={props.variant ?? "timeline"}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn("w-full border-border/80 dark:border-white/10", props.className)}
      {...nativeDivProps(props)}
    >
      <FeedHeader
        title={props.title}
        description={props.description}
        unreadItems={unreadItems}
        labels={labels}
        onMarkAllRead={props.onMarkAllRead}
      />
      <CardContent data-slot="activity-feed-content" className="pt-5 pb-6">
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={labels}
          skeletonRows={4}
        >
          {settled && <FeedTabs props={props} items={settled} labels={labels} />}
        </DataState>
      </CardContent>
    </Card>
  );
}
