import type { ComponentProps, ReactNode } from "react";

export type ToolActivitySurface = "clean" | "classic";

export interface ActivityTool {
  id: string;
  name: string;
  color?: string;
}

export interface ActivityDay {
  label: string;
  counts: Readonly<Record<string, number>>;
}

export interface ToolActivityProps extends Omit<ComponentProps<"div">, "children"> {
  tools: readonly ActivityTool[];
  days: readonly ActivityDay[];
  unit?: string;
  title?: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  surface?: ToolActivitySurface;
}
