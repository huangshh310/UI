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

/** 组件内部生成的文案；含变量的文案为函数 */
export interface ReasoningEffortLabels {
  /** 外层 fieldset 的无障碍名称 */
  group: string;
  /** stepped 滑块的无障碍名称 */
  stepped: string;
  /** segmented 单选组名称 */
  segmented: string;
  /** cards 单选组名称 */
  cards: string;
  /** dial 旋钮名称 */
  dial: string;
  /** spectrum 档位条名称 */
  spectrum: string;
  /** orbit 档位轨名称 */
  orbit: string;
  /** rack 拨片组名称 */
  rack: string;
  /** rack 单个拨片名称；stage 为罗马数字序号 */
  rackStage: (stage: string, label: string) => string;
  /** matrix 档位条名称 */
  matrix: string;
  /** popover 触发按钮名称 */
  popoverTrigger: (label: string) => string;
  /** popover 面板标题 */
  popoverTitle: string;
  /** popover 面板右上角刻度说明 */
  popoverScale: string;
  /** icon 循环按钮名称 */
  iconTrigger: (label: string) => string;
  /** budget 卡片标题 */
  budgetTitle: string;
  /** budget 滑轨名称 */
  budgetTrack: string;
  /** budget 卡「预计思考量」行标题 */
  budgetTokens: string;
  /** budget 卡思考量数值，budget 为档位的 tokenBudget */
  budgetTokensValue: (budget: string) => string;
  /** budget 卡「预计等待」行标题 */
  budgetLatency: string;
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
  /** 是否在紧凑变体中附带预计耗时提示 */
  showMeta?: boolean;
  /** 禁用切换 */
  disabled?: boolean;
  /** 档位配置（文案、耗时、预算）；省略时使用内置 4 档配置 DEFAULT_REASONING_OPTIONS */
  options?: ReasoningEffortOption[];
  /** 覆盖组件内部文案 */
  labels?: Partial<ReasoningEffortLabels>;
  /** 档位变更回调 */
  onValueChange?: (value: ReasoningEffortLevel) => void;
}
