// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Collapsible：单个可展开内容区域，适合 FAQ、高级设置与渐进披露。
 */

import { cn } from "@/lib/utils";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { cva } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import { type ComponentProps, type ReactNode } from "react";

export const collapsibleTriggerVariants = cva(
  "group flex w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-lg border-0 bg-transparent px-3 py-2 text-left font-sans text-sm font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
);

export const collapsiblePanelVariants = cva(
  "overflow-hidden text-sm text-muted-foreground data-ending-style:opacity-0 data-starting-style:opacity-0",
);
export interface CollapsibleProps extends Omit<ComponentProps<"div">, "children"> {
  /** 触发器内容 */
  trigger: ReactNode;
  /** 面板内容 */
  children: ReactNode;
  /** 受控展开状态 */
  open?: boolean;
  /** 非受控初始展开状态 */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  /** 触发器附加类名 */
  triggerClassName?: string;
  /** 面板附加类名 */
  contentClassName?: string;
}
export const Collapsible = ({
  trigger,
  children,
  open,
  defaultOpen,
  onOpenChange,
  disabled,
  className,
  triggerClassName,
  contentClassName,
  ...rest
}: CollapsibleProps) => (
  <BaseCollapsible.Root
    {...rest}
    open={open}
    defaultOpen={defaultOpen}
    onOpenChange={(next) => onOpenChange?.(next)}
    disabled={disabled}
    data-slot="collapsible"
    className={className}
  >
    <BaseCollapsible.Trigger
      data-slot="collapsible-trigger"
      className={cn(collapsibleTriggerVariants(), triggerClassName)}
    >
      <span className="min-w-0 flex-1">{trigger}</span>
      <ChevronDown
        aria-hidden="true"
        className="size-4 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast) group-data-panel-open:rotate-180"
      />
    </BaseCollapsible.Trigger>
    <BaseCollapsible.Panel
      data-slot="collapsible-panel"
      className={cn(collapsiblePanelVariants(), contentClassName)}
    >
      <div className="px-3 pb-3 pt-1">{children}</div>
    </BaseCollapsible.Panel>
  </BaseCollapsible.Root>
);
