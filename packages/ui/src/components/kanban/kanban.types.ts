import type { ComponentProps, ReactNode } from "react";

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

export interface KanbanProps extends Omit<ComponentProps<"section">, "defaultValue"> {
  /** 列配置列表 */
  columns: KanbanColumnItem[];
  /** 列顺序变化回调（拖拽列头手柄重排整列时触发） */
  onColumnsChange?: (columns: KanbanColumnItem[]) => void;
  /** 受控卡片数组 */
  items?: KanbanCardItem[];
  /** 非受控初始卡片数组 */
  defaultItems?: KanbanCardItem[];
  /** 卡片数组变化回调（拖拽、键盘流转或新增后触发） */
  onItemsChange?: (items: KanbanCardItem[]) => void;
  /** 卡片跨列或同列重排时的结构化回调 */
  onMoveItem?: (payload: KanbanMovePayload) => void;
  /** 点击某张卡片时的回调 */
  onCardClick?: (card: KanbanCardItem) => void;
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
  /** 是否允许在列底快速新建卡片 */
  allowQuickAdd?: boolean;
  /** 新增卡片时的回调 */
  onAddItem?: (card: KanbanCardItem) => void;
  /** 自定义卡片内容渲染器（用于分类标签卡、进度条卡、路线图投票卡等业务场景） */
  renderCard?: (card: KanbanCardItem) => ReactNode;
  /** 紧凑密度 */
  size?: "default" | "compact";
}
