import type { ComponentProps, ReactNode } from "react";

export interface ContextWindowItem {
  id: string;
  label: string;
  tokens: number;
}
export interface ContextPart {
  id: string;
  label: string;
  tokens?: number;
  items?: ContextWindowItem[];
  locked?: boolean;
  compact?: boolean | number;
  color?: string;
}
export interface ContextWindowProps extends Omit<ComponentProps<"div">, "children"> {
  parts: ContextPart[];
  limit: number;
  model?: string;
  modelIcon?: ReactNode;
  expanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  compacting?: string;
  onRemoveItem?: (partId: string, itemId: string) => void;
  onCompact?: (partId: string) => void | Promise<void>;
  action?: { label: string; onClick: () => void };
  warnAt?: number;
  cells?: number;
  columns?: number;
}
