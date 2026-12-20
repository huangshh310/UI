"use client";

/** Fieldset：用一个共享 legend 组织相关控制件，并统一下发禁用状态。 */
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { cn } from "@matt-ui/utils";
import type { FieldsetProps } from "./fieldset.types.js";
import {
  FIELDSET_DESCRIPTION_CLASS,
  FIELDSET_LEGEND_CLASS,
  FIELDSET_ROOT_CLASS,
} from "./fieldset.variants.js";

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
