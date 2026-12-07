// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ActivityFeedBlock：由 Card、Tabs、Badge、EmptyState 与 Button 组合的团队通知与系统审计动态流区块。
 */

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Tabs } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { CheckCheck } from "lucide-react";
import { useId, useState } from "react";

export const ACTIVITY_DEFAULT_ITEMS: ActivityEntry[] = [
  {
    id: "a1",
    actor: "林知远",
    initials: "林",
    title: "发布了 edge-gateway v2.4.1 至东京与新加坡节点",
    detail: "构建耗时 28s，双主题 axe 巡检 0 违规。",
    time: "3 分钟前",
    category: "deploy",
    unread: true,
  },
  {
    id: "a2",
    actor: "安全策略引擎",
    initials: "安",
    title: "检测到新的 SSH 公钥已添加到 CI 发布环境",
    detail: "指纹 SHA256:9f2a…4c8e，已通过 SSO 二次校验。",
    time: "24 分钟前",
    category: "security",
    unread: true,
  },
  {
    id: "a3",
    actor: "陈屿",
    initials: "陈",
    title: "更新了 Cobalt Blue 信号色对比度审计基线",
    detail: "主色对比度维持 4.95:1，焦点环对背景 3.4:1。",
    time: "2 小时前",
    category: "team",
  },
  {
    id: "a4",
    actor: "周宁",
    initials: "周",
    title: "同步了 71 个 Registry 条目至私有分发仓",
    detail: "全量 Registry 源码安装与独立构建验证通过。",
    time: "昨天 18:40",
    category: "deploy",
  },
];

export const ACTIVITY_CATEGORY_META: Record<
  ActivityCategory,
  { label: string; variant: "soft" | "warning" | "outline"; nodeTone: string }
> = {
  deploy: {
    label: "部署",
    variant: "soft",
    nodeTone: "border-transparent bg-signal/12 text-info dark:bg-signal/20",
  },
  security: {
    label: "安全",
    variant: "warning",
    nodeTone: "border-amber-600/30 bg-amber-500/12 text-amber-900 dark:text-amber-200",
  },
  team: {
    label: "协作",
    variant: "outline",
    nodeTone: "border-border/80 bg-secondary text-foreground dark:border-white/12",
  },
};
export type ActivityCategory = "deploy" | "security" | "team";

export type ActivityFeedVariant = "timeline" | "list";

export interface ActivityEntry {
  id: string;
  actor: string;
  initials: string;
  title: string;
  detail: string;
  time: string;
  category: ActivityCategory;
  unread?: boolean;
}

export interface ActivityFeedBlockProps {
  /** 受控动态条目 */
  items?: ActivityEntry[];
  /** 初始动态条目 */
  initialItems?: ActivityEntry[];
  /** 区块标题 */
  title?: string;
  /** 区块副标题 */
  description?: string;
  /** 列表展示变体：时间线或平铺列表 */
  variant?: ActivityFeedVariant;
  /** 是否使用紧凑密度 */
  compact?: boolean;
  /** 标记单条已读回调 */
  onMarkRead?: (id: string) => void;
  /** 全部标记已读回调 */
  onMarkAllRead?: () => void;
  /** 自定义类名 */
  className?: string;
}
const FeedAvatar = ({ item, isTimeline }: { item: ActivityEntry; isTimeline: boolean }) => {
  const meta = ACTIVITY_CATEGORY_META[item.category];
  return (
    <div className="relative flex flex-col items-center self-stretch">
      <span
        className={cn(
          "relative z-10 mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-solid text-xs font-semibold",
          meta.nodeTone,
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
};

const FeedRowMeta = ({
  item,
  titleId,
  onMarkRead,
}: {
  item: ActivityEntry;
  titleId: string;
  onMarkRead: (id: string) => void;
}) => (
  <div className="flex shrink-0 items-center gap-2">
    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{item.time}</span>
    {item.unread && (
      <Button
        size="sm"
        variant="ghost"
        radius="pill"
        aria-describedby={titleId}
        onClick={() => onMarkRead(item.id)}
      >
        标为已读
      </Button>
    )}
  </div>
);

const FeedItemRow = ({
  item,
  variant,
  compact,
  onMarkRead,
}: {
  item: ActivityEntry;
  variant: ActivityFeedVariant;
  compact: boolean;
  onMarkRead: (id: string) => void;
}) => {
  const titleId = useId();
  const meta = ACTIVITY_CATEGORY_META[item.category];
  return (
    <div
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
            <Badge variant={meta.variant} size="sm">
              {meta.label}
            </Badge>
            {item.unread && (
              <Badge variant="outline" size="sm" dot>
                未读
              </Badge>
            )}
          </div>
          <p id={titleId} className="m-0 mt-1 text-sm font-medium text-foreground">
            {item.title}
          </p>
          <p className="m-0 mt-0.5 text-xs leading-relaxed text-muted-foreground">{item.detail}</p>
        </div>
      </div>
      <FeedRowMeta item={item} titleId={titleId} onMarkRead={onMarkRead} />
    </div>
  );
};

const FeedList = ({
  items,
  emptyTitle,
  variant,
  compact,
  onMarkRead,
}: {
  items: ActivityEntry[];
  emptyTitle: string;
  variant: ActivityFeedVariant;
  compact: boolean;
  onMarkRead: (id: string) => void;
}) => {
  if (items.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description="所有工作区动态均已处理完毕，有新事件时会实时出现在这里。"
      />
    );
  }
  return (
    <div className="overflow-hidden rounded-2xl border border-solid border-border/80 bg-card/60 dark:border-white/10">
      {items.map((item) => (
        <FeedItemRow
          key={item.id}
          item={item}
          variant={variant}
          compact={compact}
          onMarkRead={onMarkRead}
        />
      ))}
    </div>
  );
};

const buildTabGroups = (items: ActivityEntry[]) => {
  const unread = items.filter((item) => item.unread);
  return [
    {
      value: "all",
      label: "全部",
      badge: String(items.length),
      list: items,
      empty: "暂无工作区动态",
    },
    {
      value: "unread",
      label: "未读",
      badge: String(unread.length),
      list: unread,
      empty: "暂无未读通知",
    },
    {
      value: "deploy",
      label: "部署",
      list: items.filter((i) => i.category === "deploy"),
      empty: "暂无部署动态",
    },
    {
      value: "security",
      label: "安全",
      list: items.filter((i) => i.category === "security"),
      empty: "暂无安全事件",
    },
    {
      value: "team",
      label: "团队",
      list: items.filter((i) => i.category === "team"),
      empty: "暂无团队动态",
    },
  ];
};

const buildFeedTabs = (
  items: ActivityEntry[],
  variant: ActivityFeedVariant,
  compact: boolean,
  onMarkRead: (id: string) => void,
) =>
  buildTabGroups(items).map(({ value, label, badge, list, empty }) => ({
    value,
    label,
    badge,
    content: (
      <FeedList
        items={list}
        emptyTitle={empty}
        variant={variant}
        compact={compact}
        onMarkRead={onMarkRead}
      />
    ),
  }));

const FeedHeader = ({
  title,
  description,
  unreadCount,
  onMarkAll,
}: {
  title: string;
  description: string;
  unreadCount: number;
  onMarkAll: () => void;
}) => (
  <CardHeader className="flex flex-col gap-3 border-b border-solid border-border/75 pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <CardTitle>{title}</CardTitle>
        <Badge variant={unreadCount > 0 ? "soft" : "success"} size="sm" dot>
          {unreadCount > 0 ? `${unreadCount} 条未读` : "已全部阅读"}
        </Badge>
      </div>
      <CardDescription className="mt-1">{description}</CardDescription>
    </div>
    <Button
      size="sm"
      variant="outline"
      radius="pill"
      disabled={unreadCount === 0}
      onClick={onMarkAll}
    >
      <CheckCheck className="size-3.5" />
      <span>全部已读</span>
    </Button>
  </CardHeader>
);

export const ActivityFeedBlock = (props: ActivityFeedBlockProps) => {
  const [innerItems, setInnerItems] = useState(props.initialItems ?? ACTIVITY_DEFAULT_ITEMS);
  const items = props.items ?? innerItems;
  const variant = props.variant ?? "timeline";
  const unreadCount = items.filter((item) => item.unread).length;
  const handleMarkRead = (id: string) => {
    if (props.items === undefined) {
      setInnerItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, unread: false } : item)),
      );
    }
    props.onMarkRead?.(id);
  };
  const handleMarkAll = () => {
    if (props.items === undefined) {
      setInnerItems((prev) => prev.map((item) => ({ ...item, unread: false })));
    }
    props.onMarkAllRead?.();
  };

  return (
    <Card
      data-slot="activity-feed-block"
      data-variant={variant}
      className={cn("w-full border-border/80 dark:border-white/10", props.className)}
    >
      <FeedHeader
        title={props.title ?? "通知中心与审计动态"}
        description={props.description ?? "集中追踪生产部署、安全审计与团队配置变更。"}
        unreadCount={unreadCount}
        onMarkAll={handleMarkAll}
      />
      <CardContent className="pt-5 pb-6">
        <Tabs
          items={buildFeedTabs(items, variant, props.compact ?? false, handleMarkRead)}
          defaultValue="all"
          variant="pill"
        />
      </CardContent>
    </Card>
  );
};
