/**
 * SpringSelect 的兼容类型：行为类型由 canonical Select 定义，这里只隐藏内部 motion 参数。
 */
import type {
  SelectDot,
  SelectLabels,
  SelectMultipleProps,
  SelectOption,
  SelectRadius,
  SelectSingleProps,
  SelectSize,
  SelectTone,
  SelectVariant,
} from "../select/index.js";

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
