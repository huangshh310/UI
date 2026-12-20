import type { CSSProperties, ReactNode } from "react";

export type SelectionBasketVariant = "default" | "inverted" | "glass";
export type SelectionBasketSize = "sm" | "md";
export type SelectionBasketPosition = "bottom" | "top";

export interface SelectionBasketAction {
  id: string;
  label: string;
  icon?: ReactNode;
  tone?: "default" | "signal" | "destructive";
  disabled?: boolean;
  onClick: () => void;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface SelectionBasketLabels {
  /** 操作栏的无障碍名称 */
  toolbar: string;
  /** 计数文案 */
  selected: (count: number) => string;
  /** 读屏实时播报文案 */
  announce: (count: number) => string;
  /** 全选按钮文字 */
  selectAll: (total: number) => string;
  /** 清空按钮的无障碍名称 */
  clear: string;
}

export interface SelectionBasketProps {
  /** 已选条目数量；为 0 时收起 */
  count: number;
  /** 可选总数；与 onSelectAll 同时提供且未全选时显示「全选」按钮 */
  totalCount?: number;
  /** 批量操作按钮列表 */
  actions: SelectionBasketAction[];
  /** 视觉风格：default 磨砂浅浮舱 / inverted 高对比反色浮舱 / glass 轻透胶囊 */
  variant?: SelectionBasketVariant;
  /** 尺寸密度 */
  size?: SelectionBasketSize;
  /** 悬浮吸附位置（仅 floating=true 时生效） */
  position?: SelectionBasketPosition;
  /** 全选回调；未提供时不渲染全选按钮 */
  onSelectAll?: () => void;
  /** 清空选择回调；未提供时不渲染清空按钮 */
  onClear?: () => void;
  /** 是否固定悬浮在视口边缘（文档预览可设 false） */
  floating?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<SelectionBasketLabels>;
  /** 自定义类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
}
