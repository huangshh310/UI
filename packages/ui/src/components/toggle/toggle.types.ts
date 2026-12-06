/**
 * Toggle 的类型定义。
 */
import type { ReactNode } from "react";

export interface ToggleProps {
  children: ReactNode;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  disabled?: boolean;
  value?: string;
  variant?: "default" | "outline";
  size?: "sm" | "default" | "lg";
  className?: string;
  "aria-label"?: string;
}
