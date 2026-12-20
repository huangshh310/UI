import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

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
