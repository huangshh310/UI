// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** Fieldset：用一个共享 legend 组织相关控制件，并统一下发禁用状态。 */

import { cn } from "@/lib/utils";
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { type ReactNode } from "react";

export const FIELDSET_ROOT_CLASS =
  "m-0 min-w-0 space-y-3 rounded-xl border border-solid border-border/70 p-4";
export const FIELDSET_LEGEND_CLASS = "text-sm font-semibold text-foreground";
export const FIELDSET_DESCRIPTION_CLASS = "text-xs text-muted-foreground";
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
    className={cn(FIELDSET_ROOT_CLASS, className)}
  >
    <div className="space-y-1">
      <BaseFieldset.Legend className={FIELDSET_LEGEND_CLASS}>{legend}</BaseFieldset.Legend>
      {description && <div className={FIELDSET_DESCRIPTION_CLASS}>{description}</div>}
    </div>
    <div className="space-y-3">{children}</div>
  </BaseFieldset.Root>
);
