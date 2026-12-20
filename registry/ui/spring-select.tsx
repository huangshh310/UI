// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * SpringSelect：带轻微回弹过冲的 Select 视觉变体。
 *
 * 行为实现已经下沉到 canonical Select；这里只保留弹簧动效与历史上的 data-slot，
 * 避免两套选择器复制同一份键盘、焦点、分组和表单逻辑。
 */

import {
  Select,
  type SelectDot,
  type SelectLabels,
  type SelectMultipleProps,
  type SelectOption,
  type SelectRadius,
  type SelectSingleProps,
  type SelectSize,
  type SelectTone,
  type SelectVariant,
} from "@/components/ui/select";
import { type ReactNode } from "react";

export const SPRING_SELECT_MOTION = "spring" as const;
export type SpringSelectVariant = SelectVariant;
export type SpringSelectSize = SelectSize;
export type SpringSelectRadius = SelectRadius;
export type SpringSelectTone = SelectTone;
export type SpringSelectDot = SelectDot;
export type SpringSelectOption = SelectOption;
export type SpringSelectLabels = SelectLabels;
export type SpringSelectSingleProps = Omit<SelectSingleProps, "motion">;
export type SpringSelectMultipleProps = Omit<SelectMultipleProps, "motion">;
export type SpringSelectProps = SpringSelectSingleProps | SpringSelectMultipleProps;
const SpringSelectShell = ({ children }: { children: ReactNode }) => (
  <div data-slot="spring-select" className="contents">
    {children}
  </div>
);
export const SpringSelect = (props: SpringSelectProps) => (
  <SpringSelectShell>
    <Select {...props} motion={SPRING_SELECT_MOTION} />
  </SpringSelectShell>
);
