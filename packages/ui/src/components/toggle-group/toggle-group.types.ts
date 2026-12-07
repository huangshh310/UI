/**
 * ToggleGroup 的类型定义。
 */
import type { ReactNode } from "react";

export interface ToggleGroupOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
}

export interface ToggleGroupProps {
  options: ToggleGroupOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  multiple?: boolean;
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
  size?: "sm" | "default" | "lg";
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}
