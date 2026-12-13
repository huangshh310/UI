import type { ComponentProps } from "react";

export type AwayItemKind = "needs-you" | "failed" | "done";

export interface AwayItem {
  id: string;
  title: string;
  kind: AwayItemKind;
  detail?: string;
  action?: string | false;
}

export interface AwaySummaryLabels {
  title: string;
  needsYou: (count: number) => string;
  failed: (count: number) => string;
  done: (count: number) => string;
  kindNeedsYou: string;
  kindFailed: string;
  kindDone: string;
  actionNeedsYou: string;
  actionFailed: string;
  actionDone: string;
  showMore: (count: number) => string;
  showLess: string;
  dismiss: string;
  divider: (when: string, total: number) => string;
  sinceClock: (time: string) => string;
  empty: string;
}

export interface AwaySummaryProps extends Omit<ComponentProps<"div">, "children"> {
  since: Date | number | string;
  items: readonly AwayItem[];
  onAction?: (id: string, item: AwayItem) => void | Promise<unknown>;
  onDismiss?: () => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  limit?: number;
  timeStyle?: "duration" | "clock";
  now?: Date | number;
  labels?: Partial<AwaySummaryLabels>;
}
