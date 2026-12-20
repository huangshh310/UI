/**
 * Rating 的类型定义。
 */
import type { VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import type { ratingVariants } from "./rating.variants.js";

export type RatingSize = VariantProps<typeof ratingVariants>["size"];

/** 组件内部生成的文案；含变量的文案为函数 */
export interface RatingLabels {
  /** 未提供 aria-label / aria-labelledby 时轨道的无障碍名称 */
  label: string;
  /** 读屏播报的分值文本，同时用于只读态图片名称 */
  valueText: (value: number, max: number) => string;
}

export interface RatingProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** 受控值；传入后组件不维护内部状态 */
  value?: number;
  /** 非受控初始值 */
  defaultValue?: number;
  /** 最大分值（星星数量） */
  max?: number;
  /** 步进精度：1 整星 / 0.5 半星 / 0.1 十分位 */
  step?: number;
  /** 只读展示，不响应指针与键盘 */
  readOnly?: boolean;
  /** 禁用：不可交互且降低透明度 */
  disabled?: boolean;
  /** 表单字段名（可交互时写入隐藏 input 参与原生提交） */
  name?: string;
  /** 在尾部显示数值文本 */
  showValue?: boolean;
  /** 必填：轨道标记 aria-required */
  required?: boolean;
  /** 错误提示；存在时渲染 role=alert 文案并经 aria-describedby 关联到轨道 */
  error?: ReactNode;
  /** 覆盖尾部数值文本格式，默认一位小数 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<RatingLabels>;
  /** 尺寸规格 */
  size?: RatingSize;
  /** 自定义星形图标；默认五角星 */
  icon?: ReactNode;
  /** 值变更回调（用户交互触发，精度按 step 对齐） */
  onValueChange?: (value: number) => void;
}
