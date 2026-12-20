import type { CSSProperties, ReactNode } from "react";

export type ResizablePanelsVariant = "card" | "flush";

export type ResizableHandleStyle = "pill" | "line" | "dots";

export interface ResizablePanelItem {
  id: string;
  /** 非受控时的初始占比（百分比 0-100）；受控时以 layout 为准 */
  defaultSize?: number;
  /** 最小占比 */
  minSize?: number;
  /** 最大占比 */
  maxSize?: number;
  /** 面板内容 */
  content: ReactNode;
}

/** 组件内部生成的文案 */
export interface ResizablePanelsLabels {
  /** 分隔手柄的无障碍名称；index 为手柄序号（从 0 开始） */
  handle: (index: number) => string;
}

export interface ResizablePanelsProps {
  /** 分栏方向 */
  orientation?: "horizontal" | "vertical";
  /** 外观变体：发丝卡片容器或无边框全幅工作区 */
  variant?: ResizablePanelsVariant;
  /** 分隔手柄风格：胶囊握柄 / 极简发丝线 / 三点握柄 */
  handleStyle?: ResizableHandleStyle;
  /** 面板配置列表（至少 2 项） */
  panels: ResizablePanelItem[];
  /** 受控布局：各面板百分比，顺序与 panels 一致 */
  layout?: number[];
  /** 非受控的初始布局；省略时取各面板 defaultSize */
  defaultLayout?: number[];
  /** 布局变化回调（拖拽或键盘调整中的各面板百分比） */
  onLayoutChange?: (layout: number[]) => void;
  /** 一次调整结束（松开指针或按键）后的最终布局，适合持久化 */
  onLayoutCommit?: (layout: number[]) => void;
  /** 方向键单次步进百分比 */
  step?: number;
  /** 覆盖组件内部文案 */
  labels?: Partial<ResizablePanelsLabels>;
  /** 自定义容器类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
}
