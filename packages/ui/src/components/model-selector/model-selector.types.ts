/**
 * ModelSelector 的类型定义：支持多供应商筛选、1-9 键帽快捷键、
 * 离散推理深度滑块与深度思考 / 联网开关的紧凑浮层选择器。
 */
import type { ComponentProps } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type ReasoningEffort = "fast" | "balanced" | "deep" | "xhigh" | "max";

export interface EffortLevelOption {
  value: ReasoningEffort;
  /** 档位显示名称（如 快速 / 均衡 / 深度 / 超高 / 极致） */
  label: string;
  /** 可选高亮色系：默认蓝调，最高档可用 violet 呈现星尘高光 */
  accent?: "blue" | "violet";
}

export type ModelProviderId =
  | "anthropic"
  | "openai"
  | "google"
  | "deepseek"
  | "xai"
  | "mistral"
  | "qwen"
  | "custom"
  | (string & {});

export type ModelCapabilityTag = "reasoning" | "vision" | "fast" | "code";

export type ModelSelectorVariant = "pill" | "ghost" | "glass";

export type ModelSelectorSize = "sm" | "md";

export type ModelSelectorAlign = "start" | "center" | "end";

export type ModelSelectorSide = "top" | "bottom";

export interface ModelOption {
  id: string;
  /** 模型显示名 */
  name: string;
  /** 模型供应商显示名 */
  provider?: string;
  /** 供应商图标键，省略时自动依据 provider 名称匹配 */
  providerId?: ModelProviderId;
  /** 一句话场景定位（悬停或详情展示） */
  description?: string;
  /** 上下文窗口标记（如 200K / 1M） */
  contextWindow?: string;
  /** 可选短标签（如 推荐 / New / 开源） */
  badge?: string;
  /** 可选吞吐或延迟提示 */
  speedHint?: string;
  /** 能力徽章标签 */
  capabilities?: ModelCapabilityTag[];
  /** 是否支持调节推理深度与深度思考，默认 true */
  supportsReasoning?: boolean;
}

/** 列表条目别名 */
export type ModelSelectorItem = ModelOption;

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export type ModelSelectorData = readonly ModelOption[];

export interface ModelSelectorValue {
  modelId: string;
  provider?: string;
  effort: ReasoningEffort;
  extendedThinking: boolean;
  webSearch: boolean;
}

/** 组件内部生成的全部文案 */
export interface ModelSelectorLabels extends DataStateLabels {
  triggerPrefix: string;
  placeholder: string;
  searchAria: string;
  searchPlaceholder: string;
  clearSearch: string;
  providerFilter: string;
  allProviders: string;
  otherProvider: string;
  modelList: string;
  groupedModelList: string;
  noMatches: string;
  effortTitle: string;
  effortHelpAria: string;
  effortHelpText: string;
  effortFaster: string;
  effortStronger: string;
  effortFixed: string;
  effortRecommended: string;
  thinking: string;
  webSearch: string;
}

export interface ModelSelectorBaseProps
  extends
    Omit<ComponentProps<"button">, "children" | "value" | "defaultValue" | "onChange">,
    DataStatusProps {
  /** 受控浮层开关 */
  open?: boolean;
  /** 非受控初始浮层开关，默认 false */
  defaultOpen?: boolean;
  /** 浮层开关变化回调 */
  onOpenChange?: (open: boolean) => void;
  /** 受控模型 ID */
  modelId?: string;
  /** 非受控默认模型 ID */
  defaultModelId?: string;
  /** 受控推理深度 */
  effort?: ReasoningEffort;
  /** 非受控默认推理深度，默认 balanced */
  defaultEffort?: ReasoningEffort;
  /** 自定义离散推理深度档位列表 */
  effortLevels?: EffortLevelOption[];
  /** 在滑块下方标注推荐的目标档位，默认 balanced */
  recommendedEffort?: ReasoningEffort;
  /** 推理深度问号气泡说明文本（覆盖 labels.effortHelpText） */
  effortHelpText?: string;
  /** 受控深度思考开关 */
  extendedThinking?: boolean;
  /** 非受控默认深度思考状态，默认 true */
  defaultExtendedThinking?: boolean;
  /** 是否展示深度思考开关，默认 true */
  showThinkingToggle?: boolean;
  /** 深度思考开关文案（覆盖 labels.thinking） */
  thinkingLabel?: string;
  /** 触发器视觉变体：pill 发丝胶囊、ghost 无框输入栏触发器、glass 毛玻璃胶囊 */
  variant?: ModelSelectorVariant;
  /** 触发器尺寸密度，默认 md */
  size?: ModelSelectorSize;
  /** 浮层水平对齐方式，默认 start */
  align?: ModelSelectorAlign;
  /** 浮层弹出方向，默认 bottom；嵌入输入栏底部时建议设为 top */
  side?: ModelSelectorSide;
  /** 当存在多个供应商时是否显示顶部供应商筛选胶囊，默认 true */
  showProviderTabs?: boolean;
  /** 是否在列表内按供应商小标题分组展示，默认 false */
  groupByProvider?: boolean;
  /** 是否展示推理深度离散滑块，默认 true（兼容 showEffortSlider） */
  showEffortToggle?: boolean;
  /** showEffortToggle 的语义别名 */
  showEffortSlider?: boolean;
  /** 是否展示联网检索开关，默认 false */
  showWebSearchToggle?: boolean;
  /** 受控联网开关状态 */
  webSearch?: boolean;
  /** 非受控初始联网开关状态，默认 false */
  defaultWebSearch?: boolean;
  /** 是否在浮层顶部启用搜索过滤框，默认 true */
  searchable?: boolean;
  /** 是否在浮层打开时支持 1-9 数字键快速切换模型，默认 true */
  enableShortcuts?: boolean;
  /** 任意配置项变更回调 */
  onValueChange?: (next: ModelSelectorValue) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<ModelSelectorLabels>;
}

export type ModelSelectorProps<TSource = ModelSelectorData> = ModelSelectorBaseProps &
  DataSourceProps<ModelSelectorData, TSource>;
