/**
 * DrawCheckbox 的类型定义。
 */
import type { VariantProps } from "class-variance-authority";
import type { CSSProperties, ReactNode } from "react";
import type { CheckboxShape, CheckboxSize, CheckboxTone } from "../checkbox/index.js";
import type { drawCheckboxItemVariants } from "./draw-checkbox.variants.js";

type ItemVariantProps = VariantProps<typeof drawCheckboxItemVariants>;

export type DrawCheckboxVariant = NonNullable<ItemVariantProps["variant"]>;
export type DrawCheckboxShape = CheckboxShape;
export type DrawCheckboxSize = CheckboxSize;
export type DrawCheckboxTone = CheckboxTone;
export type DrawCheckboxControlPosition = "left" | "right";

export interface DrawCheckboxProps {
  id?: string;
  name?: string;
  value?: string;
  /** 容器外观：行内默认、C 端服务卡片、胶囊标签或轻盈列表行 */
  variant?: DrawCheckboxVariant;
  /** 复选框几何形状：圆角方块、全圆胶囊或利落方角 */
  shape?: DrawCheckboxShape;
  /** 复选框与文案尺寸 */
  size?: DrawCheckboxSize;
  /** 勾选态语义色：墨色 primary、品牌信号色 signal 或警示 destructive */
  tone?: DrawCheckboxTone;
  /** 复选框位于文案左侧还是右侧（卡片/设置行常用 right） */
  controlPosition?: DrawCheckboxControlPosition;
  /** 复选框旁的标签内容，同时作为复选框的可访问名称 */
  label?: ReactNode;
  /** 标签下方的补充说明，经 aria-describedby 关联 */
  description?: ReactNode;
  /** 左侧图标或徽标（适合 card / pill / tile 变体） */
  icon?: ReactNode;
  /** 标签旁的轻盈徽章（如「推荐」「新功能」「PRO」） */
  badge?: ReactNode;
  /** 右侧附加信息（如价格「￥28/月」或截止时间） */
  trailing?: ReactNode;
  /** 待办清单划线模式：勾选后文案柔和淡出并添加删除线 */
  strikethrough?: boolean;
  /** 错误提示文案；传入后自动标记 aria-invalid 并播报 alert */
  error?: ReactNode;
  /** 受控勾选状态 */
  checked?: boolean;
  /** 非受控初始勾选状态，默认否 */
  defaultChecked?: boolean;
  /** 半选态（部分选中） */
  indeterminate?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** 追加到根节点（有标签时为整行，否则为复选框本体）的类名 */
  className?: string;
  /** 追加到根节点的内联样式 */
  style?: CSSProperties;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}
