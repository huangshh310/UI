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
