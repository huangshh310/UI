/** ScrollArea 的类型定义。 */
import type { ReactNode } from "react";

export interface ScrollAreaProps {
  children: ReactNode;
  height?: number | string;
  width?: number | string;
  orientation?: "vertical" | "horizontal" | "both";
  keepScrollbarsMounted?: boolean;
  className?: string;
  viewportClassName?: string;
}
