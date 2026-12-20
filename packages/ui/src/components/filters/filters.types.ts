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
  /** 文本/数值输入占位提示，未传时使用 labels.valuePlaceholder */
  placeholder?: string;
}

export interface FilterRule {
  id: string;
  field: string;
  operator: FilterOperator;
  value: string;
}

export type FiltersSize = "default" | "sm";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface FiltersLabels {
  /** 添加筛选按钮 */
  add: string;
  /** 清空筛选按钮 */
  clear: string;
  /** 运算符「是」 */
  operatorIs: string;
  /** 运算符「不是」 */
  operatorIsNot: string;
  /** 运算符「包含」 */
  operatorContains: string;
  /** 运算符「大于」 */
  operatorGt: string;
  /** 运算符「小于」 */
  operatorLt: string;
  /** 运算符切换按钮的可访问名称 */
  operatorTrigger: (field: string, operator: string) => string;
  /** 值输入框的可访问名称 */
  editValue: (field: string) => string;
  /** 值输入框的默认占位提示 */
  valuePlaceholder: string;
  /** 枚举字段尚未选值时胶囊中的提示 */
  selectValue: string;
  /** 文本/数值字段尚未输入时胶囊中的提示 */
  inputValue: string;
  /** 移除按钮的可访问名称 */
  remove: (field: string) => string;
}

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
  /** 禁用全部添加、编辑、移除与清空操作 */
  disabled?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<FiltersLabels>;
}
