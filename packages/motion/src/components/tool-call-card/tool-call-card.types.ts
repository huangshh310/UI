import type { ComponentProps, ReactNode } from "react";

export type ToolCallCardStatus = "running" | "success" | "error";
export type ToolCallCardSurface = "clean" | "classic";

export interface ToolCallCardProps extends Omit<ComponentProps<"div">, "children"> {
  name: string;
  status: ToolCallCardStatus;
  summary?: ReactNode;
  icon?: ReactNode;
  args?: unknown;
  result?: unknown;
  error?: string;
  startedAt?: number;
  duration?: number;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  openOnError?: boolean;
  onRetry?: () => void;
  maxCodeHeight?: number;
  surface?: ToolCallCardSurface;
}

export interface ToolCallGroupProps extends Omit<ComponentProps<"div">, "children"> {
  children: ReactNode;
  label?: string;
  runningLabel?: string;
  duration?: number;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  surface?: ToolCallCardSurface;
}
