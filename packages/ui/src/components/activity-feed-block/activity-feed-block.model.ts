/**
 * ActivityFeedBlock 的默认文案与分类页签推导。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  ActivityFeedBlockItem,
  ActivityFeedBlockLabels,
  ActivityFeedTab,
} from "./activity-feed-block.types.js";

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

export const ACTIVITY_FEED_TABS: readonly ActivityFeedTab[] = [
  "all",
  "unread",
  "deploy",
  "security",
  "team",
];

export const isActivityFeedTab = (value: string): value is ActivityFeedTab =>
  ACTIVITY_FEED_TABS.some((tab) => tab === value);

export interface ActivityTabGroup {
  value: ActivityFeedTab;
  label: string;
  badge?: string;
  list: ActivityFeedBlockItem[];
  empty: string;
}

/** 按页签拆分条目；全部与未读页签带计数徽章 */
export const buildActivityTabGroups = (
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
