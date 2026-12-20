/**
 * Kanban 的类型定义：数据模型、文案、事件载荷与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type KanbanPriority = "low" | "medium" | "high" | "urgent";

export type KanbanColumnTone = "neutral" | "signal" | "info" | "success" | "warning";

export type KanbanVariant = "default" | "frame";

export type KanbanBadgeStyle = "soft" | "outline";

export interface KanbanColumnItem {
  /** 列唯一标识 */
  id: string;
  /** 列标题 */
  title: string;
  /** 可选列副标题说明 */
  description?: string;
  /** 可选列头前导图标（如状态圆环图标） */
  icon?: ReactNode;
  /** 可选列标识色（用于状态圆点） */
  tone?: KanbanColumnTone;
  /** 是否在列头标题左侧显示状态色点 */
  showDot?: boolean;
  /** 可选在制上限（WIP Limit） */
  wipLimit?: number;
}

export interface KanbanCardItem {
  /** 卡片唯一标识 */
  id: string;
  /** 所属列 ID */
  columnId: string;
  /** 卡片标题 */
  title: string;
  /** 可选摘要说明 */
  summary?: string;
  /** 优先级标识 */
  priority?: KanbanPriority;
  /** 分类或标签列表 */
  tags?: string[];
  /** 负责人姓名 */
  assignee?: string;
  /** 可选负责人头像图片地址 */
  avatarUrl?: string;
  /** 可选日期或元信息文案（如 "2025年1月10日"） */
  meta?: string;
  /** 可选进度百分比（0 - 100） */
  progress?: number;
  /** 可选投票计数 */
  votes?: number;
}

export interface KanbanMovePayload {
  cardId: string;
  fromColumnId: string;
  toColumnId: string;
  toIndex: number;
}

/** 看板数据模型：列配置与卡片列表，由使用者直接提供或经 adapter 从自有接口数据转换 */
export interface KanbanData {
  /** 列配置，按数组顺序从左到右排列 */
  columns: KanbanColumnItem[];
  /** 全部卡片，按 columnId 归入各列并保持数组内顺序 */
  items: KanbanCardItem[];
}

/** 列底快速新建提交的草稿 */
export interface KanbanAddPayload {
  columnId: string;
  title: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface KanbanLabels extends DataStateLabels {
  /** 未提供 aria-label 时看板地标的名称 */
  board: string;
  /** 快速新建按钮的可见文字 */
  addCard: string;
  /** 快速新建按钮的无障碍名称 */
  addCardIn: (column: string) => string;
  /** 新建输入框占位文字 */
  newCardPlaceholder: string;
  /** 新建输入框的无障碍名称 */
  newCardTitle: (column: string) => string;
  /** 取消新建 */
  cancel: string;
  /** 提交新建 */
  submitAdd: string;
  /** 列重排手柄的无障碍名称 */
  reorderColumn: (column: string) => string;
  /** 卡片的无障碍名称（含操作提示） */
  card: (title: string) => string;
  /** 列内没有卡片时的占位文字 */
  emptyColumn: string;
  /** 优先级徽章文字 */
  priority: Record<KanbanPriority, string>;
}

export interface KanbanBaseProps
  extends Omit<ComponentProps<"article">, "defaultValue">, DataStatusProps {
  /** 非受控的初始看板数据（未传 data 时生效） */
  defaultData?: KanbanData;
  /** 拖拽、键盘流转、列重排或新建后的完整看板数据；受控时据此写回 data */
  onDataChange?: (data: KanbanData) => void;
  /** 卡片跨列或同列重排时的结构化回调 */
  onMoveItem?: (payload: KanbanMovePayload) => void;
  /** 点击或按 Enter / 空格激活卡片时的回调 */
  onCardClick?: (card: KanbanCardItem) => void;
  /**
   * 列底快速新建提交时调用；提供时各列渲染「添加卡片」入口。
   * 返回新卡片时由组件插入对应列并经 onDataChange 回传；返回 void 时由使用者自行写入 data。
   */
  onAddItem?: (draft: KanbanAddPayload) => KanbanCardItem | void;
  /**
   * 看板容器视觉风格：
   * - "default"：纯白自适应高度列卡，紧贴卡片堆叠
   * - "frame"：柔灰等高框架列槽，与纯白卡片形成双层明度对比
   */
  variant?: KanbanVariant;
  /** 优先级徽章样式（默认 "soft" 柔和填充；可选 "outline" 1px 描边） */
  badgeStyle?: KanbanBadgeStyle;
  /** 拖拽卡片时是否在原位保留虚线占位槽（默认 true） */
  showPlaceholder?: boolean;
  /** 是否允许拖拽列头手柄重排整列（默认 true） */
  draggableColumns?: boolean;
  /** 列计数徽章位置："inline" 紧跟标题（默认）或 "end" 推至列头最右 */
  countAlign?: "inline" | "end";
  /** 自定义卡片内容渲染器（用于分类标签卡、进度条卡、路线图投票卡等业务场景） */
  renderCard?: (card: KanbanCardItem) => ReactNode;
  /** 紧凑密度 */
  size?: "default" | "compact";
  /** 覆盖组件内部文案 */
  labels?: Partial<KanbanLabels>;
}

/** data 为受控看板数据（可经 adapter 转换）；与 defaultData 二选一 */
export type KanbanProps<TSource = KanbanData> = KanbanBaseProps &
  DataSourceProps<KanbanData, TSource>;
