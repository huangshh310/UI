/** Toolbar 的类型定义。 */
import type { ReactNode } from "react";

export interface ToolbarButtonItem {
  id: string;
  label: ReactNode;
  ariaLabel?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export interface ToolbarProps {
  groups: ToolbarButtonItem[][];
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
  loopFocus?: boolean;
  className?: string;
}
