import type { ComponentDoc } from "./registry.types";

export const MODEL_PICKER_DOC: ComponentDoc = {
  slug: "model-picker",
  name: "Model Picker",
  category: "ai",
  registryName: "model-picker",
  createdAt: "2026-12-18",
  description:
    "面向 AI 聊天输入框与编码代理的轻量模型选择控件：悬停或键盘遍历模型时，速度、质量、成本三列五段评分条交错填满并淡出其余行，底部实时呈现按思考强度换算的首字耗时与每百万 token 价格，支持多分组切换、文案覆盖与表单校验态。",
  usage: `import { Claude, OpenAI } from "@lobehub/icons";
import { ModelPicker, type PickerGroup, type PickerModel } from "@/components/ui/model-picker";
import { useState } from "react";

const groups: PickerGroup[] = [
  { id: "claude-code", label: "Claude Code", icon: <Claude.Color size={13} />, meta: "本地终端" },
  { id: "codex", label: "Codex CLI", icon: <OpenAI size={13} />, meta: "沙箱执行" },
];

const models: PickerModel[] = [
  { id: "cc-opus", name: "Opus 4.5", description: "复杂推理", group: "claude-code", icon: <Claude.Color size={13} />, speed: 2, quality: 5, cost: 5, latencyMs: 2100, pricePerM: 25 },
  { id: "codex-gpt5", name: "GPT-5 Codex", description: "日常主力", group: "codex", icon: <OpenAI size={13} />, speed: 4, quality: 4, cost: 3, latencyMs: 900, pricePerM: 15 },
  { id: "auto", name: "Auto", description: "按消息自动分配" },
];

export function Demo() {
  const [modelId, setModelId] = useState("cc-opus");
  const [thinking, setThinking] = useState(true);
  const [effort, setEffort] = useState<"low" | "medium" | "high">("high");
  const [webSearch, setWebSearch] = useState(false);

  return (
    <ModelPicker
      models={models}
      groups={groups}
      showGroupInTrigger
      value={modelId}
      onChange={setModelId}
      thinking={thinking}
      onThinkingChange={setThinking}
      effort={effort}
      onEffortChange={setEffort}
      webSearch={webSearch}
      onWebSearchChange={setWebSearch}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 风格与动态评分预估",
      description:
        "默认 Clean 视觉预设：悬停任意模型行时，三组五段条交错高亮填充、其余行淡出，底部实时显示按低（×1.6）/中（×2.5）/高（×4）推理强度换算的首字延迟与百万 token 价格；开启深度思考后推理强度分段平滑展开。",
      file: "model-picker/basic.tsx",
    },
    {
      slug: "providers",
      name: "多供应商分组（Tabs 与同屏 Sections）",
      description:
        '当接入 Anthropic、OpenAI、Google、DeepSeek 等多个供应商时，支持通过顶部紧凑标签切换（groupLayout="tabs"）或同屏分区列表（groupLayout="sections"），未归属分组的 Auto 项作为全局路由保留在末尾。',
      file: "model-picker/providers.tsx",
      directory: false,
    },
    {
      slug: "agent-clis",
      name: "多 Agent CLI 运行时切换",
      description:
        "面向 Claude Code、Codex CLI、Gemini CLI、OpenCode 等多编程代理 CLI 共存场景：通过顶部标签切换运行环境并在列头呈现环境说明（group.meta），开启 showGroupInTrigger 直观展示当前来源与所选模型。",
      file: "model-picker/agent-clis.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic 托盘风格与顶部右对齐弹出",
      description:
        '使用 surface="classic" 浅灰外托盘包裹内卡的单色墨黑风格，配合 side="top" 与 align="end" 适配固定在视口底部的聊天输入栏。',
      file: "model-picker/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "models",
      type: "readonly PickerModel[]",
      defaultValue: "[]",
      description: "模型配置数组；空数组时面板渲染空态提示。",
    },
    {
      name: "groups",
      type: "readonly PickerGroup[]",
      defaultValue: "—",
      description: "多供应商或多 Agent CLI 分组定义（含图标与 meta 说明）。",
    },
    {
      name: "groupLayout",
      type: '"tabs" | "sections"',
      defaultValue: '"tabs"',
      description: "2 个及以上分组时选择顶部标签切换或同屏分区滚动。",
    },
    {
      name: "showAllGroup",
      type: "boolean",
      defaultValue: "false",
      description: "tabs 模式下是否在分组标签前附加「全部」视图。",
    },
    {
      name: "activeGroup",
      type: "string",
      defaultValue: "—",
      description: "tabs 模式下受控的当前激活分组 ID。",
    },
    {
      name: "defaultActiveGroup",
      type: "string",
      defaultValue: "已选模型分组",
      description: "tabs 模式下非受控的初始激活分组 ID。",
    },
    {
      name: "onActiveGroupChange",
      type: "(groupId: string) => void",
      defaultValue: "—",
      description: "切换激活分组时触发。",
    },
    {
      name: "showGroupInTrigger",
      type: "boolean",
      defaultValue: "false",
      description: "是否在触发器中以次级前缀显示当前模型所属分组名。",
    },
    { name: "value", type: "string", defaultValue: "—", description: "受控的当前选中模型 ID。" },
    {
      name: "defaultValue",
      type: "string",
      defaultValue: "models[0].id",
      description: "非受控的初始选中模型 ID。",
    },
    {
      name: "onChange",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "选择模型时触发。",
    },
    {
      name: "thinking",
      type: "boolean",
      defaultValue: "—",
      description: "受控的深度思考开关状态。",
    },
    {
      name: "defaultThinking",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的深度思考初始状态。",
    },
    {
      name: "onThinkingChange",
      type: "(on: boolean) => void",
      defaultValue: "—",
      description: "切换深度思考开关时触发。",
    },
    {
      name: "effort",
      type: '"low" | "medium" | "high"',
      defaultValue: "—",
      description: "受控的推理强度档位。",
    },
    {
      name: "defaultEffort",
      type: '"low" | "medium" | "high"',
      defaultValue: '"medium"',
      description: "非受控的初始推理强度档位。",
    },
    {
      name: "onEffortChange",
      type: "(effort: ModelPickerEffort) => void",
      defaultValue: "—",
      description: "切换推理强度时触发。",
    },
    {
      name: "webSearch",
      type: "boolean",
      defaultValue: "—",
      description: "受控的联网搜索开关状态。",
    },
    {
      name: "defaultWebSearch",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的联网搜索初始状态。",
    },
    {
      name: "onWebSearchChange",
      type: "(on: boolean) => void",
      defaultValue: "—",
      description: "切换联网搜索开关时触发。",
    },
    { name: "open", type: "boolean", defaultValue: "—", description: "受控的菜单浮层展开状态。" },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的菜单浮层初始展开状态。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "菜单浮层展开或关闭时触发。",
    },
    {
      name: "showThinking",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示深度思考开关与推理强度控制行。",
    },
    {
      name: "showWebSearch",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示联网搜索开关行。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉预设风格。",
    },
    {
      name: "side",
      type: '"bottom" | "top"',
      defaultValue: '"bottom"',
      description: "浮层相对触发器的弹出方向。",
    },
    {
      name: "align",
      type: '"start" | "end"',
      defaultValue: '"start"',
      description: "浮层水平对齐方式，窄屏下自动校正视口边界。",
    },
    {
      name: "currencySymbol",
      type: "string",
      defaultValue: '"$"',
      description: "未提供 formatPrice 时用于拼接价格前缀的货币符号。",
    },
    {
      name: "formatLatency",
      type: "(ms: number, thinking: boolean, effort: ModelPickerEffort) => string",
      defaultValue: "`~0.0s`",
      description: "覆盖底部首字耗时的格式化函数。",
    },
    {
      name: "formatPrice",
      type: "(pricePerM: number) => string",
      defaultValue: "`${currencySymbol}${pricePerM}`",
      description: "覆盖底部每百万 token 价格的格式化函数。",
    },
    {
      name: "labels",
      type: "Partial<ModelPickerLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（占位、列标题、开关、推理强度、空态、播报与无障碍名称）。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用触发器与全部交互。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "false",
      description: "标记为必选，向列表透传 aria-required。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读模式，允许浏览模型配置但阻止变更选中项与开关状态。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误校验提示；传入时设置 aria-invalid 并渲染 role=alert 提示。",
    },
  ],
  accessibility: [
    '触发器声明 aria-haspopup="dialog"、aria-expanded、aria-controls、aria-describedby 与动态 aria-label；按 Enter、Space 或 ↓ 打开菜单并将焦点送入模型列表。',
    '多分组 tabs 模式采用 role="tablist" 与 role="tab"，支持 ← / → 在供应商或 Agent CLI 间切换，按 ↓ 直接将焦点送入下方模型列表。',
    '模型列表使用 role="listbox"、aria-required、aria-invalid 与 aria-activedescendant 响应 ↑ / ↓ / Home / End 导航并实时同步底部预估。',
    '深度思考与联网搜索采用 role="switch"；推理强度采用单 Tab 停靠点的 role="radiogroup"；错误提示使用 role="alert"。',
  ],
};
