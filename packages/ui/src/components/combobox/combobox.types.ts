/**
 * Combobox 的类型定义（支持单选搜索、多选芯片、分组、动态创建与 Clean / Classic 双表面）。
 */
import type { VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import type { comboboxDotVariants, comboboxGroupVariants } from "./combobox.variants.js";

export type ComboboxVariant = NonNullable<VariantProps<typeof comboboxGroupVariants>["variant"]>;
export type ComboboxSize = NonNullable<VariantProps<typeof comboboxGroupVariants>["size"]>;
export type ComboboxRadius = NonNullable<VariantProps<typeof comboboxGroupVariants>["radius"]>;
export type ComboboxDot = NonNullable<VariantProps<typeof comboboxDotVariants>["dot"]>;
export type ComboboxSurface = "default" | "clean" | "classic";

export interface ComboboxOption {
  value: string;
  label: string;
  /** 选项同行辅助说明（例如角色或副标题） */
  hint?: string;
  /** 选项下方补充说明 */
  description?: string;
  /** 选项左侧图标或自定义微件 */
  icon?: ReactNode;
  /** 选项头像：图片地址或传 true 自动生成首字母头像 */
  avatar?: string | true;
  /** 选项左侧自定义颜色圆点（支持 --ui-* 变量或 CSS 色值） */
  color?: string;
  /** 选项右侧紧凑附加文本（例如版本号或角色） */
  badge?: string;
  /** 选项左侧状态圆点颜色 */
  dot?: ComboboxDot;
  /** 所属分组标题；相同 group 的选项自动归入同一分组 */
  group?: string;
  /** 额外参与搜索过滤的关键词 */
  keywords?: readonly string[];
  disabled?: boolean;
}

interface ComboboxBaseProps {
  /** 候选项列表 */
  options: ComboboxOption[];
  /** 标签文本，自动关联到搜索输入框 */
  label?: string;
  /** 输入框占位文本 */
  placeholder?: string;
  /** 无匹配结果时的提示文案，默认「没有匹配项」 */
  emptyText?: string;
  /** 视觉风格：标准描边、柔灰填充或轻浮雕 */
  variant?: ComboboxVariant;
  /** 视觉表面：default（经典基础）、clean（极简单层卡片）或 classic（外层灰托盘嵌卡） */
  surface?: ComboboxSurface;
  /** 触发器高度尺寸 */
  size?: ComboboxSize;
  /** 圆角风格 */
  radius?: ComboboxRadius;
  /** 输入框前置装饰图标（不传时可通过 showSearchIcon 显示默认搜索图标） */
  prefix?: ReactNode;
  /** 是否显示前置搜索图标，默认否 */
  showSearchIcon?: boolean;
  /** 搜索关键词变化时调用（可用于异步远程检索） */
  onInputValueChange?: (query: string) => void;
  /** 是否处于远程检索中 */
  loading?: boolean;
  /** 是否允许点击清除按钮清空选中值（default 表面默认是，clean/classic 默认否） */
  clearable?: boolean;
  /** 当输入关键词无精确匹配时，是否显示创建新选项行 */
  creatable?: boolean;
  /** 自定义创建新项对象，不传时默认生成 { value, label } */
  onCreate?: (text: string) => ComboboxOption | void;
  /** 创建行文案生成器，默认「创建 “…”」 */
  createLabel?: (text: string) => string;
  /** 多选模式下最多展示的芯片数量，超出部分折叠为 +N 计数徽章 */
  maxVisibleTags?: number;
  /** 是否在下拉面板底部显示已选计数与键盘提示栏 */
  showFooter?: boolean;
  /** 是否默认展开下拉面板 */
  defaultOpen?: boolean;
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

export interface ComboboxSingleProps extends ComboboxBaseProps {
  /** 单选模式（默认） */
  multiple?: false;
  /** 受控选中值；null 表示未选 */
  value?: string | null;
  /** 非受控初始选中值 */
  defaultValue?: string | null;
  /** 选中值变化时调用 */
  onValueChange?: (value: string | null) => void;
}

export interface ComboboxMultipleProps extends ComboboxBaseProps {
  /** 开启多选可移除芯片模式 */
  multiple: true;
  /** 受控选中值数组 */
  value?: string[];
  /** 非受控初始选中值数组 */
  defaultValue?: string[];
  /** 选中值数组变化时调用 */
  onValueChange?: (value: string[]) => void;
}

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps;
