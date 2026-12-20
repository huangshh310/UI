import type { ComponentDoc } from "./registry.types";

export const MODEL_SELECTOR_DOC: ComponentDoc = {
  slug: "model-selector",
  name: "Model Selector",
  description:
    "多供应商模型与推理深度浮层选择器：模型目录由使用者提供并可经 adapter 转换，支持供应商筛选、搜索过滤、1–9 键帽快捷键、蓝→星尘紫离散推理深度滑块、深度思考 / 联网开关以及加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "model-selector",
  createdAt: "2026-11-23",
  usage: `import { ModelSelector, type ModelSelectorData, type ModelSelectorValue } from "@/components/ui/model-selector";

interface CatalogResponse {
  items: { id: string; displayName: string; provider: string; context: string }[];
}

const toModels = (res: CatalogResponse): ModelSelectorData =>
  res.items.map((item) => ({
    id: item.id,
    name: item.displayName,
    provider: item.provider,
    contextWindow: item.context,
  }));

export function ModelPicker({
  response,
  isLoading,
  error,
  refetch,
  onSelect,
}: {
  response?: CatalogResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onSelect: (value: ModelSelectorValue) => void;
}) {
  return (
    <ModelSelector
      data={response}
      adapter={toModels}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      variant="ghost"
      size="sm"
      side="top"
      align="end"
      onValueChange={onSelect}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "输入栏多供应商模型与推理深度浮层",
      description:
        "点击输入栏右下角触发器向上展开浮层：顶部切换多供应商与搜索过滤，按 1–8 数字键秒切模型，拖拽离散推理深度滑块至「极致」触发星尘渐变，并一键切换深度思考。",
      file: "model-selector/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "点击触发器展开浮层，分别查看加载骨架、空态与带重试按钮的错误态。",
      file: "model-selector/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有模型目录接口",
      description:
        "直接传入后端原始响应并经 adapter 转换为 ModelSelectorData，同时演示 labels 文案覆盖。",
      file: "model-selector/adapter.tsx",
      directory: false,
    },
    {
      slug: "toolbar",
      name: "嵌入 PromptInput 工具栏（含分组与联网）",
      description: "在 PromptInput 底部同时开启供应商小标题分组与联网检索拨动开关。",
      file: "model-selector/toolbar.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "触发器外观变体（pill / ghost / glass）",
      description: "分别适配对话顶栏（pill）、输入栏极简触发器（ghost）与悬浮毛玻璃条（glass）。",
      file: "model-selector/variants.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ModelSelectorData | TSource",
      defaultValue: "—",
      description: "可选模型集合；缺省或为空数组时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ModelSelectorData",
      defaultValue: "—",
      description: "将自有接口结构转换为 ModelSelectorData 的适配函数。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据是否为空自动推导。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息。" },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    { name: "open", type: "boolean", defaultValue: "—", description: "受控浮层展开状态。" },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始浮层展开状态。",
    },
    { name: "modelId", type: "string", defaultValue: "—", description: "受控的当前模型 ID。" },
    {
      name: "defaultModelId",
      type: "string",
      defaultValue: "data[0].id",
      description: "非受控的默认模型 ID。",
    },
    {
      name: "effort",
      type: "ReasoningEffort",
      defaultValue: "—",
      description: "受控的推理深度档位。",
    },
    {
      name: "defaultEffort",
      type: "ReasoningEffort",
      defaultValue: '"balanced"',
      description: "非受控的初始推理深度档位。",
    },
    {
      name: "effortLevels",
      type: "EffortLevelOption[]",
      defaultValue: "5 档默认配置",
      description: "自定义离散推理深度档位列表。",
    },
    {
      name: "recommendedEffort",
      type: "ReasoningEffort",
      defaultValue: '"balanced"',
      description: "滑块下方推荐标尺目标档位。",
    },
    {
      name: "extendedThinking",
      type: "boolean",
      defaultValue: "—",
      description: "受控的深度思考开关状态。",
    },
    {
      name: "defaultExtendedThinking",
      type: "boolean",
      defaultValue: "true",
      description: "非受控的初始深度思考开关状态。",
    },
    {
      name: "showThinkingToggle",
      type: "boolean",
      defaultValue: "true",
      description: "是否展示底栏深度思考开关。",
    },
    {
      name: "showEffortToggle",
      type: "boolean",
      defaultValue: "true",
      description: "是否展示推理深度滑块（同 showEffortSlider）。",
    },
    {
      name: "showWebSearchToggle",
      type: "boolean",
      defaultValue: "false",
      description: "是否展示底栏联网检索开关。",
    },
    {
      name: "webSearch",
      type: "boolean",
      defaultValue: "—",
      description: "受控的联网检索开关状态。",
    },
    {
      name: "defaultWebSearch",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始联网检索开关状态。",
    },
    {
      name: "showProviderTabs",
      type: "boolean",
      defaultValue: "true",
      description: "多供应商时是否显示顶部供应商筛选胶囊。",
    },
    {
      name: "groupByProvider",
      type: "boolean",
      defaultValue: "false",
      description: "是否在列表内按供应商小标题分组展示。",
    },
    {
      name: "searchable",
      type: "boolean",
      defaultValue: "true",
      description: "是否在浮层顶部显示搜索过滤框。",
    },
    {
      name: "enableShortcuts",
      type: "boolean",
      defaultValue: "true",
      description: "浮层打开时是否启用 1–9 数字键快切。",
    },
    {
      name: "variant",
      type: '"pill" | "ghost" | "glass"',
      defaultValue: '"pill"',
      description: "触发器视觉变体。",
    },
    { name: "size", type: '"sm" | "md"', defaultValue: '"md"', description: "触发器尺寸密度。" },
    {
      name: "side",
      type: '"top" | "bottom"',
      defaultValue: '"bottom"',
      description: "浮层弹出方向。",
    },
    {
      name: "align",
      type: '"start" | "center" | "end"',
      defaultValue: '"start"',
      description: "浮层水平对齐方式。",
    },
    { name: "disabled", type: "boolean", defaultValue: "false", description: "禁用触发器按钮。" },
    {
      name: "labels",
      type: "Partial<ModelSelectorLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内所有用户可见文案与数据状态文案。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "浮层展开或收起时触发。",
    },
    {
      name: "onValueChange",
      type: "(value: ModelSelectorValue) => void",
      defaultValue: "—",
      description: "模型、供应商、推理深度、深度思考或联网状态变更时触发。",
    },
  ],
  accessibility: [
    "基于 @base-ui/react Popover 实现碰撞感知定位、Escape 关闭与触发器焦点归位；加载态标记 aria-busy，错误态以 role=alert 播报。",
    '模型列表采用原生 <fieldset> 与 aria-pressed 按钮，推理深度滑块基于原生 <input type="range"> 完整支持键盘方向键，底栏开关使用 role="switch"。',
    "1–9 数字快捷键在搜索框聚焦或按下修饰键时自动让位，避免与搜索输入冲突。",
  ],
};
