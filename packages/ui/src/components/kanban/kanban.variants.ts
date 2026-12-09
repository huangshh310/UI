import { cva } from "class-variance-authority";
import type { KanbanBadgeStyle, KanbanColumnTone, KanbanPriority } from "./kanban.types.js";

/**
 * 看板列容器变体：
 * - default：纯白（bg-card）自适应高度列，1px 极细边框，无重阴影；
 * - frame：柔灰（bg-muted/45）等高框架列槽，与纯白卡片形成清晰双层明度差。
 */
export const kanbanColumnVariants = cva(
  "group/col flex min-w-0 flex-col rounded-xl border transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      variant: {
        default: "bg-card border-border/80",
        frame: "bg-muted/45 border-border/75 dark:bg-muted/25",
      },
      size: {
        default: "p-3 gap-2.5",
        compact: "p-2.5 gap-2",
      },
      dragOver: {
        true: "border-ring/70 bg-muted/55 ring-1 ring-ring/25",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      dragOver: false,
    },
  },
);

export const kanbanDotToneMap: Record<KanbanColumnTone, string> = {
  neutral: "bg-muted-foreground",
  signal: "bg-signal",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
};

export const kanbanPriorityLabelMap: Record<KanbanPriority, string> = {
  low: "低",
  medium: "中",
  high: "高",
  urgent: "加急",
};

export const kanbanPrioritySoftMap: Record<KanbanPriority, string> = {
  low: "bg-warning/14 text-warning dark:bg-warning/16",
  medium: "bg-muted text-foreground/85 dark:bg-muted/80",
  high: "bg-destructive/12 text-destructive dark:bg-destructive/15",
  urgent: "bg-destructive/14 text-destructive dark:bg-destructive/15",
};

export const kanbanPriorityOutlineMap: Record<KanbanPriority, string> = {
  low: "border border-warning/45 bg-background text-warning",
  medium: "border border-border bg-background text-foreground/85",
  high: "border border-destructive/45 bg-background text-destructive",
  urgent: "border border-destructive/55 bg-background text-destructive",
};

export function kbPriorityBadgeClass(priority: KanbanPriority, style: KanbanBadgeStyle): string {
  return style === "outline" ? kanbanPriorityOutlineMap[priority] : kanbanPrioritySoftMap[priority];
}

/** 校验头像地址白名单（仅允许站内相对路径或 http/https） */
export function kbSafeAvatarUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? trimmed : null;
  } catch {
    return null;
  }
}
