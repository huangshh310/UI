/**
 * AwaySummary 的类型定义：数据模型、文案、事件与 Props。
 */
import type { ComponentProps } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type AwayItemKind = "needs-you" | "failed" | "done";

/** 单条离开期间动态：数据模型的列表条目 */
export interface AwaySummaryItem {
  id: string;
  title: string;
  kind: AwayItemKind;
  detail?: string;
  action?: string | false;
}

/** AwaySummaryItem 的兼容别名 */
export type AwayItem = AwaySummaryItem;

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface AwaySummaryData {
  /** 用户离开的时间点；也可通过顶层 since 属性提供（非成功态时保持标题时间可见） */
  since?: Date | number | string;
  /** 离开期间的后台动态列表 */
  items: readonly AwaySummaryItem[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AwaySummaryLabels extends DataStateLabels {
  title: string;
  needsYou: (count: number) => string;
  failed: (count: number) => string;
  done: (count: number) => string;
  kindNeedsYou: string;
  kindFailed: string;
  kindDone: string;
  actionNeedsYou: string;
  actionFailed: string;
  actionDone: string;
  showMore: (count: number) => string;
  showLess: string;
  dismiss: string;
  divider: (when: string, total: number) => string;
  sinceClock: (time: string) => string;
}

export interface AwaySummaryBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 离开时间点；优先于 data.since，便于加载或错误态仍在标题栏展示 */
  since?: Date | number | string;
  /** 点击单行操作按钮时触发；未提供时不渲染行内操作按钮 */
  onAction?: (id: string, item: AwaySummaryItem) => void | Promise<unknown>;
  /** 点击「知道了」时触发 */
  onDismiss?: () => void;
  /** 受控折叠状态 */
  collapsed?: boolean;
  /** 非受控初始折叠状态 */
  defaultCollapsed?: boolean;
  /** 折叠状态变更时触发 */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** 默认展示行数上限 */
  limit?: number;
  /** 离开时间显示模式 */
  timeStyle?: "duration" | "clock";
  /** 当前时间基准 */
  now?: Date | number;
  /** 覆盖离开时长 / 起始时刻的格式化 */
  formatDate?: (since: Date, now: Date) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AwaySummaryLabels>;
}

export type AwaySummaryProps<TSource = AwaySummaryData> = AwaySummaryBaseProps &
  DataSourceProps<AwaySummaryData, TSource>;
