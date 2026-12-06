import ModelSelectorBasicDemo from "@/demos/model-selector/basic";
import ModelSelectorToolbarDemo from "@/demos/model-selector/toolbar";
import ModelSelectorVariantsDemo from "@/demos/model-selector/variants";
import type { ComponentDoc } from "./registry.types";

export const MODEL_SELECTOR_DOC: ComponentDoc = {
  slug: "model-selector",
  name: "Model Selector",
  description:
    "多供应商模型与推理深度浮层选择器，内置 Anthropic / OpenAI / Google / DeepSeek 供应商筛选栏、1–9 键帽快捷键、蓝→星尘紫离散推理深度滑块与深度思考开关。",
  category: "ai",
  registryName: "model-selector",
  dependencies: [
    "@base-ui/react",
    "class-variance-authority",
    "lucide-react",
    "clsx",
    "tailwind-merge",
  ],
  createdAt: "2026-11-23",
  usage: `import { ModelSelector } from "@/components/ui/model-selector";

export function Example() {
  return <ModelSelector variant="ghost" size="sm" side="top" align="end" />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "输入栏多供应商模型与推理深度浮层",
      description:
        "点击输入栏右下角触发器向上展开浮层：顶部切换多供应商与搜索过滤，按 1–8 数字键秒切模型，拖拽离散推理深度滑块至「极致」触发星尘渐变，并一键切换深度思考。",
      file: "model-selector/basic.tsx",
      Demo: ModelSelectorBasicDemo,
    },
    {
      slug: "toolbar",
      name: "嵌入 PromptInput 工具栏（含分组与联网）",
      description: "在 PromptInput 底部同时开启供应商小标题分组与联网检索拨动开关。",
      file: "model-selector/toolbar.tsx",
      Demo: ModelSelectorToolbarDemo,
      directory: false,
    },
    {
      slug: "variants",
      name: "触发器外观变体（pill / ghost / glass）",
      description: "分别适配对话顶栏（pill）、输入栏极简触发器（ghost）与悬浮毛玻璃条（glass）。",
      file: "model-selector/variants.tsx",
      Demo: ModelSelectorVariantsDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "models / showProviderTabs / groupByProvider",
      type: "ModelOption[] / boolean / boolean",
      defaultValue: "内置 4 大供应商 8 款模型 / true / false",
      description:
        "多供应商模型集合（支持 provider / providerId / contextWindow / supportsReasoning）、顶部供应商筛选胶囊与列表内分组。",
    },
    {
      name: "effort / defaultEffort / effortLevels / recommendedEffort",
      type: '"fast" | "balanced" | "deep" | "xhigh" | "max" / EffortLevelOption[]',
      defaultValue: '"balanced" / 5 档默认 / "balanced"',
      description: "离散推理深度滑块当前值、自定义档位列表与滑块下方「推荐」标尺位置。",
    },
    {
      name: "extendedThinking / showThinkingToggle / showWebSearchToggle",
      type: "boolean / boolean / boolean",
      defaultValue: "true / true / false",
      description: "底栏「深度思考」与可选「联网检索」拨动开关的受控状态与显隐。",
    },
    {
      name: "variant / size / side / align / enableShortcuts",
      type: '"pill" | "ghost" | "glass" / "sm" | "md" / "top" | "bottom" / "start" | "center" | "end" / boolean',
      defaultValue: '"pill" / "md" / "bottom" / "start" / true',
      description: "触发器外观、弹出方向、对齐方式与浮层打开时的 1–9 数字快捷键支持。",
    },
    {
      name: "onValueChange",
      type: "(value: ModelSelectorValue) => void",
      defaultValue: "—",
      description: "模型、供应商、推理深度、深度思考或联网状态变更时触发。",
    },
  ],
  accessibility: [
    "基于 @base-ui/react Popover 实现碰撞感知定位、Escape 关闭与触发器焦点归位。",
    '模型列表采用原生 <fieldset> 与 aria-pressed 按钮，推理深度滑块基于原生 <input type="range"> 完整支持键盘方向键与辅助技术，底栏开关使用 role="switch"。',
    "1–9 数字快捷键在搜索框聚焦或按下修饰键时自动让位，避免与搜索输入冲突。",
  ],
};
