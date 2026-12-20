// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** Fieldset：用一个共享 legend 组织相关控制件，并统一下发禁用状态。 */

import { cn } from "@/lib/utils";
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { type CSSProperties, type ReactNode } from "react";

export const FIELDSET_ROOT_CLASS =
  "m-0 min-w-0 space-y-3 rounded-xl border border-solid border-border/70 p-4";
export const FIELDSET_LEGEND_CLASS = "text-sm font-semibold text-foreground";
export const FIELDSET_DESCRIPTION_CLASS = "text-xs text-muted-foreground";
export interface FieldsetProps {
  /** 整组控制件的可访问名称 */
  legend: ReactNode;
  /** legend 下方的辅助说明 */
  description?: ReactNode;
  children: ReactNode;
  /** 禁用组内全部表单控制件 */
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
}
export const Fieldset = ({
  legend,
  description,
  children,
  disabled,
  className,
  style,
}: FieldsetProps) => (
  <BaseFieldset.Root
    disabled={disabled}
    data-slot="fieldset"
    className={cn(FIELDSET_ROOT_CLASS, className)}
    style={style}
  >
    <div data-slot="fieldset-header" className="space-y-1">
      <BaseFieldset.Legend data-slot="fieldset-legend" className={FIELDSET_LEGEND_CLASS}>
        {legend}
      </BaseFieldset.Legend>
      {description && (
        <div data-slot="fieldset-description" className={FIELDSET_DESCRIPTION_CLASS}>
          {description}
        </div>
      )}
    </div>
    <div data-slot="fieldset-content" className="space-y-3">
      {children}
    </div>
  </BaseFieldset.Root>
);
