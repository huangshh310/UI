/**
 * Rating 的类型定义。
 */
import type { VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import type { ratingVariants } from "./rating.variants.js";

export type RatingSize = VariantProps<typeof ratingVariants>["size"];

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
  /** 尺寸规格 */
  size?: RatingSize;
  /** 自定义星形图标；默认五角星 */
  icon?: React.ReactNode;
  /** 值变更回调（用户交互触发，精度按 step 对齐） */
  onValueChange?: (value: number) => void;
}
