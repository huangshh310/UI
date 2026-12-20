/** Drawer 的样式定义。 */
import { cva } from "class-variance-authority";
import type { DrawerLabels } from "./drawer.types.js";

export const drawerBackdropVariants = cva(
  "fixed inset-0 z-(--ui-z-overlay) bg-black/30 backdrop-blur-[2px] transition-opacity duration-(--ui-duration-fast) data-ending-style:opacity-0 data-starting-style:opacity-0",
);

export const drawerPopupVariants = cva(
  "fixed inset-x-0 bottom-0 z-(--ui-z-modal) mx-auto flex max-h-[86dvh] w-full max-w-2xl flex-col rounded-t-2xl border border-b-0 border-solid border-border/80 bg-popover text-popover-foreground shadow-[0_-16px_48px_-18px_rgba(0,0,0,0.28)] outline-none transition-[transform,opacity] duration-(--ui-duration-fast) data-ending-style:translate-y-4 data-ending-style:opacity-0 data-starting-style:translate-y-4 data-starting-style:opacity-0 motion-reduce:transition-none dark:border-white/10",
);

/** 抽屉默认文案 */
export const DEFAULT_DRAWER_LABELS: DrawerLabels = {
  close: "关闭抽屉",
};
