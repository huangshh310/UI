/** Toolbar 的类型定义。 */
import type { CSSProperties, ReactNode } from "react";

/** 工具条中的一个命令按钮 */
export interface ToolbarButtonItem {
  /** 稳定标识，作为 onItemClick 载荷的一部分 */
  id: string;
  /** 按钮内容 */
  label: ReactNode;
  /** 仅图标时的无障碍名称 */
  ariaLabel?: string;
  /** 禁用该按钮 */
  disabled?: boolean;
  /** 点击该按钮时触发 */
  onClick?: () => void;
}

export interface ToolbarProps {
  /** 按组划分的命令按钮，组间渲染分隔符 */
  groups: ToolbarButtonItem[][];
  /** 任意按钮被点击时触发，回调被点击的条目；与条目自身的 onClick 同时生效 */
  onItemClick?: (item: ToolbarButtonItem) => void;
  /** 排列与方向键导航方向 */
  orientation?: "horizontal" | "vertical";
  /** 禁用整个工具条 */
  disabled?: boolean;
  /** 方向键在首尾之间循环 */
  loopFocus?: boolean;
  /** 根节点附加类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
  /** 工具条的无障碍名称 */
  "aria-label"?: string;
  /** 以外部元素作为工具条的无障碍名称 */
  "aria-labelledby"?: string;
}
