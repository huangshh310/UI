"use client";

/**
 * ActivityFeedBlock：由 Card、Tabs、Badge 与 Button 组合的通知中心与审计动态流区块。
 * 动态数据由使用者提供（data，可经 adapter 转换），已读等业务动作只经回调交给使用者处理。
 */
import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import { Card, CardContent } from "../card/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { Tabs } from "../tabs/index.js";
import {
  buildActivityTabGroups,
  DEFAULT_ACTIVITY_FEED_BLOCK_LABELS,
  isActivityFeedTab,
} from "./activity-feed-block.model.js";
import { FeedHeader, FeedList } from "./activity-feed-block.parts.js";
import type {
  ActivityFeedBlockItem,
  ActivityFeedBlockLabels,
  ActivityFeedBlockProps,
} from "./activity-feed-block.types.js";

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
