/**
 * ContextWindow 的类型定义：数据模型、文案、受控状态与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export interface ContextWindowItem {
  id: string;
  label: string;
  tokens: number;
}

export interface ContextPart {
  id: string;
  label: string;
  tokens?: number;
  items?: ContextWindowItem[];
  locked?: boolean;
  /** 标记该分组是否支持压缩（需配合 onCompact 回调渲染压缩按钮） */
  compact?: boolean;
  color?: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口转换 */
export interface ContextWindowData {
  /** 按顺序展示的上下文分类列表 */
  parts: ContextPart[];
  /** 上下文总容量（token 数） */
  limit: number;
  /** 可选当前模型名称 */
  model?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ContextWindowLabels extends DataStateLabels {
  /** 默认面板标题 */
  title: string;
  /** 读数右侧总量文案 */
  ofLimit: (limit: string) => string;
  /** 读屏汇总读数 */
  usageSummary: (used: string, limit: string, percent: number) => string;
  /** 压缩按钮文案 */
  compact: string;
  /** 已压缩按钮文案 */
  compacted: string;
  /** 压缩按钮无障碍名称 */
  compactAria: (actionLabel: string, partLabel: string) => string;
  /** 移除文件按钮无障碍名称 */
  removeItemAria: (itemLabel: string) => string;
  /** 正在压缩状态文案 */
  compactingStatus: string;
  /** 压缩失败状态文案 */
  compactFailedStatus: string;
  /** 压缩后释放量播报文案 */
  savedStatus: (saved: string) => string;
  /** 悬停某分类时的占比文案 */
  partShareStatus: (percent: number) => string;
  /** 窗口已满状态文案 */
  windowFullStatus: (left: string) => string;
  /** 预警态剩余容量文案 */
  leftStatus: (left: string) => string;
  /** 正常态可用容量文案 */
  freeStatus: (left: string) => string;
  /** 底部行动按钮默认文案 */
  action: string;
}

export interface ContextWindowBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 面板标题，省略时取 labels.title */
  title?: ReactNode;
  /** 覆盖右上角展示的模型名称（缺省时取 data.model） */
  model?: string;
  /** 模型名称左侧图标 */
  modelIcon?: ReactNode;
  /** 受控展开的分类 ID 列表 */
  expanded?: string[];
  /** 非受控初始展开的分类 ID 列表 */
  defaultExpanded?: string[];
  /** 展开或收起分类时触发 */
  onExpandedChange?: (ids: string[]) => void;
  /** 外部控制的正在压缩分类 ID */
  compacting?: string;
  /** 移除子项回调；未提供时不渲染移除按钮 */
  onRemoveItem?: (partId: string, itemId: string) => void;
  /** 压缩分类回调；未提供时不渲染压缩按钮 */
  onCompact?: (partId: string) => void | Promise<void>;
  /** 底部行动按钮文案，省略时取 labels.action */
  actionLabel?: ReactNode;
  /** 底部行动按钮回调；未提供时不渲染该按钮 */
  onAction?: () => void;
  /** 进入预警态的用量比例，默认 0.8 */
  warnAt?: number;
  /** 格子总数，默认 216 */
  cells?: number;
  /** 格子每行列数，默认 36 */
  columns?: number;
  /** 覆盖默认分类色板（支持 CSS 色值或 text-* 工具类） */
  palette?: readonly string[];
  /** 覆盖 token 数值格式化 */
  formatValue?: (tokens: number) => string;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<ContextWindowLabels>;
}

export type ContextWindowProps<TSource = ContextWindowData> = ContextWindowBaseProps &
  DataSourceProps<ContextWindowData, TSource>;
