"use client";

/**
 * Collapsible：单个可展开内容区域，适合 FAQ、高级设置与渐进披露。
 */
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { cn } from "@matt-ui/utils";
import { ChevronDown } from "lucide-react";
import type { CollapsibleProps } from "./collapsible.types.js";
import { collapsiblePanelVariants, collapsibleTriggerVariants } from "./collapsible.variants.js";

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
