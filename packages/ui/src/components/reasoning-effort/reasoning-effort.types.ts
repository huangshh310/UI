/**
 * ReasoningEffort 的类型定义：支持液态肩峰步进滑块、滑动胶囊分段器、
 * 输入栏下拉、图标循环按钮、思考预算遥测卡、四档对比卡片，以及精密旋钮、
 * 共振频谱、星轨跃迁、航空拨片排与点阵脉冲屏十一种形态。
 */
import type { ComponentProps } from "react";

/** 推理思考深度档位 */
export type ReasoningEffortLevel = "low" | "medium" | "high" | "max";

/** 展示变体 */
export type ReasoningEffortVariant =
  | "stepped"
  | "segmented"
  | "popover"
  | "icon"
  | "budget"
  | "cards"
  | "dial"
  | "spectrum"
  | "orbit"
  | "rack"
  | "matrix";

export interface ReasoningEffortOption {
  value: ReasoningEffortLevel;
  label: string;
  description: string;
  latency: string;
  /** 可选思考预算 Token 估值（如 "2K" / "8K" / "24K" / "64K"） */
  tokenBudget?: string;
  /** 可选推荐或场景徽标（如 "默认"） */
  badge?: string;
  bars: 1 | 2 | 3 | 4;
}

export interface ReasoningEffortProps extends Omit<
  ComponentProps<"fieldset">,
  "children" | "onChange"
> {
  /** 受控当前推理深度 */
  value?: ReasoningEffortLevel;
  /** 非受控初始推理深度，默认 "medium" */
  defaultValue?: ReasoningEffortLevel;
  /** 展示变体，默认 "segmented" */
  variant?: ReasoningEffortVariant;
  /** stepped 形态肩峰浮层内展示的模型版本号前缀，默认 "4.7" */
  modelLabel?: string;
  /** budget 形态卡片左上角标题，默认 "思考预算" */
  budgetLabel?: string;
  /** 是否在紧凑变体中附带预计耗时提示 */
  showMeta?: boolean;
  /** 禁用切换 */
  disabled?: boolean;
  /** 自定义档位文案覆盖 */
  options?: ReasoningEffortOption[];
  /** 档位变更回调 */
  onValueChange?: (value: ReasoningEffortLevel) => void;
}
