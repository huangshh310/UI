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
export interface DrawerProps {
  trigger?: ReactElement;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}
export const Drawer = ({
  trigger,
  title,
  description,
  children,
  footer,
  open,
  defaultOpen,
  onOpenChange,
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
        <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-3">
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
            aria-label="关闭抽屉"
            className="inline-flex size-8 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent p-0 font-sans text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <X aria-hidden="true" className="size-4" />
          </BaseDrawer.Close>
        </div>
        {children && (
          <div className="overflow-y-auto px-5 pb-5 text-sm text-foreground">{children}</div>
        )}
        {footer && <div className="border-t border-solid border-border/75 px-5 py-3">{footer}</div>}
      </BaseDrawer.Popup>
    </BaseDrawer.Portal>
  </BaseDrawer.Root>
);
