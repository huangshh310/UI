"use client";

/** Drawer：从屏幕底部升起的模态抽屉，适合移动端设置、筛选与详情操作。 */
import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { cn } from "@matt-ui/utils";
import { X } from "lucide-react";
import type { DrawerProps } from "./drawer.types.js";
import {
  DEFAULT_DRAWER_LABELS,
  drawerBackdropVariants,
  drawerPopupVariants,
} from "./drawer.variants.js";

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
