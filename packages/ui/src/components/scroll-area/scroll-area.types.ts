/** ScrollArea 的类型定义。 */
import type { CSSProperties, ReactNode } from "react";

export interface ScrollAreaProps {
  /** 滚动内容 */
  children: ReactNode;
  /** 容器高度，数字按 px 处理 */
  height?: number | string;
  /** 容器宽度，数字按 px 处理 */
  width?: number | string;
  /** 需要显示的滚动条方向，默认 vertical */
  orientation?: "vertical" | "horizontal" | "both";
  /** 未溢出时是否仍保留滚动条节点，默认 false */
  keepScrollbarsMounted?: boolean;
  /** 根节点类名 */
  className?: string;
  /** 根节点内联样式，与 height/width 合并（同名键以 style 为准） */
  style?: CSSProperties;
  /** 视口节点类名 */
  viewportClassName?: string;
}
