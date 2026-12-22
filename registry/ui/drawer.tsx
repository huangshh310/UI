// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** Drawer：从屏幕底部升起的模态抽屉，适合移动端设置、筛选与详情操作。 */

import { cn } from "@/lib/utils";
import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { cva } from "class-variance-authority";
import { X } from "lucide-react";
import { type ReactElement, type ReactNode } from "react";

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
/** 抽屉内部生成的文案 */
export interface DrawerLabels {
  /** 右上角关闭按钮的可访问名称 */
  close: string;
}

export interface DrawerProps {
  /** 打开抽屉的触发元素；完全受控时可省略 */
  trigger?: ReactElement;
  /** 抽屉标题，同时作为对话框的可访问名称 */
  title: ReactNode;
  /** 标题下方的补充说明 */
  description?: ReactNode;
  /** 抽屉主体内容 */
  children?: ReactNode;
  /** 底部操作区 */
  footer?: ReactNode;
  /** 受控打开状态 */
  open?: boolean;
  /** 非受控模式下的初始打开状态 */
  defaultOpen?: boolean;
  /** 打开状态变化时触发 */
  onOpenChange?: (open: boolean) => void;
  /** 覆盖内部文案 */
  labels?: Partial<DrawerLabels>;
  /** 追加到抽屉面板的类名 */
  className?: string;
}
const DrawerHeader = ({
  title,
  description,
  closeLabel,
}: {
  title: DrawerProps["title"];
  description?: DrawerProps["description"];
  closeLabel: string;
}) => (
  <div data-slot="drawer-header" className="flex items-start justify-between gap-3 px-5 pt-4 pb-3">
    <div>
      <BaseDrawer.Title className="m-0 text-base font-semibold tracking-tight text-foreground">
        {title}
      </BaseDrawer.Title>
      {description && (
        <BaseDrawer.Description className="m-0 mt-1 text-sm text-muted-foreground">
          {description}
        </BaseDrawer.Description>
      )}
    </div>
    <BaseDrawer.Close
      aria-label={closeLabel}
      data-slot="drawer-close"
      className="inline-flex size-8 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent p-0 font-sans text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <X aria-hidden="true" className="size-4" />
    </BaseDrawer.Close>
  </div>
);

export const Drawer = ({
  trigger,
  title,
  description,
  children,
  footer,
  open,
  defaultOpen,
  onOpenChange,
  labels,
  className,
}: DrawerProps) => (
  <BaseDrawer.Root
    open={open}
    defaultOpen={defaultOpen}
    onOpenChange={(next) => onOpenChange?.(next)}
  >
    {trigger && <BaseDrawer.Trigger render={trigger} />}
    <BaseDrawer.Portal>
      <BaseDrawer.Backdrop className={drawerBackdropVariants()} />
      <BaseDrawer.Popup data-slot="drawer" className={cn(drawerPopupVariants(), className)}>
        <div
          className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-muted-foreground/25"
          aria-hidden="true"
        />
        <DrawerHeader
          title={title}
          description={description}
          closeLabel={labels?.close ?? DEFAULT_DRAWER_LABELS.close}
        />
        {children && (
          <div
            data-slot="drawer-body"
            className="overflow-y-auto px-5 pb-5 text-sm text-foreground"
          >
            {children}
          </div>
        )}
        {footer && (
          <div
            data-slot="drawer-footer"
            className="border-t border-solid border-border/75 px-5 py-3"
          >
            {footer}
          </div>
        )}
      </BaseDrawer.Popup>
    </BaseDrawer.Portal>
  </BaseDrawer.Root>
);
