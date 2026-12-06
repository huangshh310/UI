// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/** Fieldset：用一个共享 legend 组织相关控制件，并统一下发禁用状态。 */

import { cn } from "@/lib/utils";
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { type ReactNode } from "react";

export interface FieldsetProps {
  legend: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}
export const Fieldset = ({ legend, description, children, disabled, className }: FieldsetProps) => (
  <BaseFieldset.Root
    disabled={disabled}
    data-slot="fieldset"
    className={cn("space-y-3 rounded-xl border border-solid border-border/70 p-4", className)}
  >
    <div className="space-y-1">
      <BaseFieldset.Legend className="text-sm font-semibold text-foreground">
        {legend}
      </BaseFieldset.Legend>
      {description && <div className="text-xs text-muted-foreground">{description}</div>}
    </div>
    <div className="space-y-3">{children}</div>
  </BaseFieldset.Root>
);
