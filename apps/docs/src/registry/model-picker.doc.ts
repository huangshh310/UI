import { ModelPickerAgentClis } from "@/demos/model-picker/agent-clis";
import { ModelPickerBasic } from "@/demos/model-picker/basic";
import { ModelPickerClassic } from "@/demos/model-picker/classic";
import { ModelPickerProviders } from "@/demos/model-picker/providers";
import type { ComponentDoc } from "./registry.types";

export const MODEL_PICKER_DOC: ComponentDoc = {
  slug: "model-picker",
  name: "Model Picker",
  category: "ai",
  registryName: "model-picker",
  createdAt: "2026-12-18",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  description:
    "面向 AI 聊天输入框与编码代理的轻量模型选择菜单：悬停或键盘遍历模型时，速度、质量、成本三列五段评分条交错填满并淡出其余行，底部实时呈现按思考强度换算的首字耗时与每百万 token 价格，并支持多供应商与多 Agent CLI 分组切换（Tabs / Sections）。",
  usage: `import { Claude, Gemini, OpenAI } from "@lobehub/icons";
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
      Demo: ModelPickerBasic,
    },
    {
      slug: "providers",
      name: "多供应商分组（Tabs 与同屏 Sections）",
      description:
        '当接入 Anthropic、OpenAI、Google、DeepSeek 等多个供应商时，支持通过顶部紧凑标签切换（groupLayout="tabs"，保持菜单定高）或同屏分区列表（groupLayout="sections"，便于跨供应商横向对比评分条），未归属分组的 Auto 项作为全局路由保留在末尾。',
      file: "model-picker/providers.tsx",
      Demo: ModelPickerProviders,
      directory: false,
    },
    {
      slug: "agent-clis",
      name: "多 Agent CLI 运行时切换",
      description:
        "面向 Claude Code、Codex CLI、Gemini CLI、OpenCode 等多编程代理 CLI 共存场景：通过顶部标签切换运行环境并在列头呈现环境说明（group.meta），开启 showGroupInTrigger 在触发器直观展示当前 CLI 来源与所选模型。",
      file: "model-picker/agent-clis.tsx",
      Demo: ModelPickerAgentClis,
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic 托盘风格与顶部右对齐弹出",
      description:
        '使用 surface="classic" 浅灰外托盘包裹内卡的单色墨黑风格，配合 side="top" 与 align="end" 适配固定在视口底部的聊天输入栏。',
      file: "model-picker/classic.tsx",
      Demo: ModelPickerClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "models",
      type: "readonly PickerModel[]",
      defaultValue: "必填",
      description:
        "模型配置数组（id、name、description、icon、group、badge、speed/quality/cost 1~5 分、latencyMs 基准首字耗时、pricePerM 每百万 token 价格）；省略三项评分时视为自动路由并在右侧显示「按需匹配」。",
    },
    {
      name: "groups / groupLayout / showAllGroup",
      type: 'readonly PickerGroup[] / "tabs" | "sections" / boolean',
      defaultValue: '无 / "tabs" / false',
      description:
        "多供应商或多 Agent CLI 分组定义（含图标与 meta 说明）；存在 2 个及以上分组时可选择顶部标签切换（tabs）或同屏分区滚动（sections），showAllGroup 控制 tabs 下是否附加「全部」视图。",
    },
    {
      name: "activeGroup / defaultActiveGroup / onActiveGroupChange",
      type: "string / string / (groupId: string) => void",
      defaultValue: "跟随当前模型所在分组",
      description:
        "tabs 模式下当前激活分组的受控/非受控状态与回调；非受控打开菜单时自动对齐到已选模型所在分组。",
    },
    {
      name: "showGroupInTrigger",
      type: "boolean",
      defaultValue: "false",
      description: "是否在触发器中将当前模型所属分组名（如 Agent CLI 名称）以次级前缀呈现。",
    },
    {
      name: "value / defaultValue / onChange",
      type: "string / string / (id: string) => void",
      defaultValue: "首项模型",
      description: "当前选中模型 ID 及变更回调，支持受控与非受控模式。",
    },
    {
      name: "thinking / defaultThinking / onThinkingChange",
      type: "boolean / boolean / (on: boolean) => void",
      defaultValue: "false",
      description: "深度思考开关状态与回调；开启后平滑展开推理强度选择区并在触发器显示思考标识。",
    },
    {
      name: "effort / defaultEffort / onEffortChange",
      type: '"low" | "medium" | "high" / ... / (effort) => void',
      defaultValue: '"medium"',
      description: "深度思考开启时的推理强度档位，对应首字耗时倍率 ×1.6 / ×2.5 / ×4。",
    },
    {
      name: "webSearch / defaultWebSearch / onWebSearchChange",
      type: "boolean / boolean / (on: boolean) => void",
      defaultValue: "false",
      description: "联网搜索开关状态与变更回调。",
    },
    {
      name: "open / defaultOpen / onOpenChange",
      type: "boolean / boolean / (open: boolean) => void",
      defaultValue: "false",
      description: "菜单浮层展开状态与变更回调。",
    },
    {
      name: "surface / side / align",
      type: '"clean" | "classic" / "bottom" | "top" / "start" | "end"',
      defaultValue: '"clean" / "bottom" / "start"',
      description: "视觉预设与浮层弹出方向、水平对齐方式，窄屏下自动校正视口左右边界。",
    },
  ],
  accessibility: [
    '触发器声明 aria-haspopup="dialog"、aria-expanded、aria-controls 与包含当前模型（及分组/思考状态）的动态 aria-label；按 Enter、Space 或 ↓ 打开菜单并将焦点送入模型列表。',
    '多分组 tabs 模式采用 role="tablist" 与 role="tab"，支持 ← / → 在供应商或 Agent CLI 间切换，按 ↓ 直接将焦点送入下方模型列表。',
    '模型列表使用 role="listbox" 与 aria-activedescendant 响应 ↑ / ↓ / Home / End 导航并实时同步底部预估，按 Enter 或 Space 选中并归还焦点。',
    '深度思考与联网搜索采用原生 role="switch"；推理强度采用单 Tab 停靠点的 role="radiogroup"；收起状态通过 inert 隔离隐藏控件，按 Esc 归还焦点至触发器。',
  ],
};
