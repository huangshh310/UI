/**
 * Filters 的公开类型定义。
 */
import type { ComponentProps, ReactNode } from "react";

export type FilterOperator = "is" | "is_not" | "contains" | "gt" | "lt";

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterFieldConfig {
  /** 字段唯一标识 */
  key: string;
  /** 字段展示名称 */
  label: string;
  /** 字段值类型：单选枚举、文本或数值 */
  type: "select" | "text" | "number";
  /** 可选前导图标 */
  icon?: ReactNode;
  /** type="select" 时的可选项 */
  options?: FilterOption[];
  /** 允许的运算符，未传时按字段类型自动推导 */
  operators?: FilterOperator[];
  /** 文本/数值输入占位提示 */
  placeholder?: string;
}

export interface FilterRule {
  id: string;
  field: string;
  operator: FilterOperator;
  value: string;
}

export type FiltersSize = "default" | "sm";

export interface FiltersProps extends Omit<ComponentProps<"div">, "children"> {
  /** 可筛选字段定义列表 */
  fields: FilterFieldConfig[];
  /** 受控筛选规则数组 */
  rules?: FilterRule[];
  /** 非受控初始筛选规则 */
  defaultRules?: FilterRule[];
  /** 规则变更回调 */
  onRulesChange?: (rules: FilterRule[]) => void;
  /** 胶囊尺寸规格 */
  size?: FiltersSize;
  /** 添加按钮文案，默认「添加筛选」 */
  addLabel?: string;
  /** 清空按钮文案，默认「清空筛选」 */
  clearLabel?: string;
}
