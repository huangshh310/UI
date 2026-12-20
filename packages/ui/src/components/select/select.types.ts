/**
 * Select 的类型定义（支持单选与多选模式）。
 */
import type { VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import type {
  selectDotVariants,
  selectItemVariants,
  selectTriggerVariants,
} from "./select.variants.js";

export type SelectVariant = NonNullable<VariantProps<typeof selectTriggerVariants>["variant"]>;
export type SelectSize = NonNullable<VariantProps<typeof selectTriggerVariants>["size"]>;
export type SelectRadius = NonNullable<VariantProps<typeof selectTriggerVariants>["radius"]>;
export type SelectTone = NonNullable<VariantProps<typeof selectItemVariants>["tone"]>;
export type SelectDot = NonNullable<VariantProps<typeof selectDotVariants>["dot"]>;

/** Select 内部生成的文案 */
export interface SelectLabels {
  /** 触发器内清空按钮的无障碍名称 */
  clear: string;
  /** 多选面板底栏的已选计数 */
  selectedCount: (count: number) => string;
  /** 多选面板底栏的清空按钮文字 */
  clearAll: string;
  /** options 为空时面板内的提示 */
  empty: string;
}

export interface SelectOption {
  value: string;
  label: string;
  /** 选项下方的补充说明 */
  description?: string;
  /** 选项左侧图标或微件 */
  icon?: ReactNode;
  /** 选项右侧紧凑附加信息（例如 "18ms" / "Pro" / "推荐"） */
  badge?: string;
  /** 选项左侧状态圆点颜色 */
  dot?: SelectDot;
  /** 分组标题；同组选项会自动归入同一分组渲染 */
  group?: string;
  disabled?: boolean;
}

interface SelectBaseProps {
  /** 下拉选项清单 */
  options: SelectOption[];
  /** 选择器上方标签，也是触发器的可访问名称 */
  label?: string;
  /** 未选择时的占位提示 */
  placeholder?: string;
  /** 视觉风格：标准描边、柔灰填充、轻浮雕或极简幽灵 */
  variant?: SelectVariant;
  /** 触发器尺寸 */
  size?: SelectSize;
  /** 圆角风格：标准、柔和圆角或胶囊形 */
  radius?: SelectRadius;
  /** 选中态与勾选图标色调 */
  tone?: SelectTone;
  /** 触发器前置装饰图标（未选中时显示） */
  prefix?: ReactNode;
  /** 单选时是否在触发器内一并显示已选项的说明文字 */
  showSelectedDescription?: boolean;
  /** 选中后是否显示一键清空按钮 */
  clearable?: boolean;
  /** 下拉面板顶部标题栏 */
  popupHeader?: ReactNode;
  /** 下拉面板底部信息栏 */
  popupFooter?: ReactNode;
  /** options 为空时面板内的自定义空态，缺省显示 labels.empty */
  emptyState?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<SelectLabels>;
  /** 内部动效模式：standard 为平稳展开，spring 供 SpringSelect 使用 */
  motion?: "standard" | "spring";
  /** 下方辅助提示文案 */
  hint?: string;
  /** 错误校验文案（传入时触发错误边框与 aria-invalid） */
  error?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  "aria-label"?: string;
}

export interface SelectSingleProps extends SelectBaseProps {
  /** 单选模式（默认） */
  multiple?: false;
  /** 受控选中值；null 表示清空 */
  value?: string | null;
  /** 非受控初始选中值 */
  defaultValue?: string | null;
  /** 选中值变化时调用 */
  onValueChange?: (value: string | null) => void;
  maxTagCount?: never;
}

export interface SelectMultipleProps extends SelectBaseProps {
  /** 开启多选模式，触发器以紧凑标签芯片展示已选项 */
  multiple: true;
  /** 受控选中值数组 */
  value?: string[];
  /** 非受控初始选中值数组 */
  defaultValue?: string[];
  /** 选中值数组变化时调用 */
  onValueChange?: (value: string[]) => void;
  /** 触发器内最多展示的芯片数量，超出折叠为 +N（默认 3） */
  maxTagCount?: number;
}

export type SelectProps = SelectSingleProps | SelectMultipleProps;
