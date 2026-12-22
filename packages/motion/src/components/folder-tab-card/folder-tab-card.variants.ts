/**
 * FolderTabCard 的外框材质、激活指示条与弹簧参数映射（不依赖 class-variance-authority）。
 */
import type { FolderTabCardLabels, FolderTabCardVariant } from "./folder-tab-card.types.js";

export const FOLDER_TAB_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
  mass: 0.75,
};

export const FOLDER_CONTENT_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
  mass: 0.72,
};

export const FOLDER_SHELL_BASE =
  "w-full max-w-md overflow-hidden rounded-[24px] border border-solid p-1.5";

export const FOLDER_SHELL_VARIANTS: Record<FolderTabCardVariant, string> = {
  default: "border-border/85 bg-secondary/90 shadow-sm dark:bg-secondary/75",
  elevated:
    "border-border/80 bg-muted shadow-md dark:border-foreground/10 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_12px_30px_-12px_rgba(0,0,0,0.48)]",
  tinted: "border-signal/22 bg-signal/[0.06] shadow-sm dark:border-signal/28 dark:bg-signal/[0.11]",
};

export const FOLDER_PANEL_VARIANTS: Record<FolderTabCardVariant, string> = {
  default: "border-border/80 bg-card shadow-xs",
  elevated: "border-border/75 bg-card shadow-sm dark:border-foreground/[0.08]",
  tinted: "border-signal/18 bg-card shadow-xs dark:border-signal/24",
};

export const FOLDER_BADGE_ACTIVE: Record<FolderTabCardVariant, string> = {
  default: "text-foreground",
  elevated: "text-foreground",
  tinted: "text-info",
};

export const FOLDER_BADGE_INACTIVE = "text-muted-foreground";

export const FOLDER_TAB_BUTTON_BASE =
  "relative inline-flex cursor-pointer items-center gap-1.5 rounded-t-[14px] border-0 bg-transparent px-3.5 py-2 font-sans text-xs font-medium tracking-[-0.01em] whitespace-nowrap transition-colors outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring [&_svg]:size-3.5 [&_svg]:shrink-0";

/** 组件内部生成的默认文案 */
export const DEFAULT_FOLDER_TAB_CARD_LABELS: FolderTabCardLabels = {
  tabList: "文件夹标签",
};
