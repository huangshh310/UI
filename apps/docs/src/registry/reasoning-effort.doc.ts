import type { ComponentDoc } from "./registry.types";

export const REASONING_EFFORT_DOC: ComponentDoc = {
  slug: "reasoning-effort",
  name: "ReasoningEffort",
  description:
    "精密触感推理深度选择器，提供精密旋钮（dial）、共振频谱（spectrum）、星轨跃迁（orbit）、航空拨片（rack）、点阵脉冲（matrix）与液态肩峰滑块（stepped）等十一种形态，同时支持跨框架 Web Components 内核。",
  category: "ai",
  registryName: "reasoning-effort",
  createdAt: "2026-12-02",
  usage: `import {
  ReasoningEffortPicker,
  type ReasoningEffortLevel,
  type ReasoningEffortOption,
} from "@/components/ui/reasoning-effort";
import { useState } from "react";

// 档位元数据由你的模型配置决定；省略 options 时使用内置 4 档
const OPTIONS: ReasoningEffortOption[] = [
  { value: "low", label: "Fast", description: "Quick replies", latency: "~1s", tokenBudget: "2K", bars: 1 },
  { value: "medium", label: "Balanced", description: "Default", latency: "~4s", tokenBudget: "8K", bars: 2 },
  { value: "high", label: "Deep", description: "Hard problems", latency: "~12s", tokenBudget: "24K", bars: 3 },
  { value: "max", label: "Max", description: "Long-horizon", latency: "~30s", tokenBudget: "64K", bars: 4 },
];

export function Example() {
  const [effort, setEffort] = useState<ReasoningEffortLevel>("high");
  return (
    <ReasoningEffortPicker
      variant="budget"
      options={OPTIONS}
      value={effort}
      onValueChange={setEffort}
      labels={{ group: "Reasoning effort", budgetTitle: "Thinking budget" }}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "十一种推理选择器形态预览",
      description:
        "支持在精密旋钮、共振频谱、星轨跃迁、航空拨片、点阵脉冲、液态肩峰滑块、分段胶囊、输入栏下拉、单钮图标循环、思考预算卡与对比卡片之间一键切换。",
      file: "reasoning-effort/basic.tsx",
    },
    {
      slug: "creative",
      name: "五种特色推理选择器联动矩阵",
      description:
        "将精密旋钮、共振频谱、航空拨片、点阵脉冲与星轨跃迁绑定到同一受控状态，直觉对比五种仪器化交互手感。",
      file: "reasoning-effort/creative.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "value",
      type: '"low" | "medium" | "high" | "max"',
      defaultValue: "—",
      description: "受控当前推理深度档位。",
    },
    {
      name: "defaultValue",
      type: '"low" | "medium" | "high" | "max"',
      defaultValue: '"medium"',
      description: "非受控初始推理深度档位。",
    },
    {
      name: "variant",
      type: '"stepped" | "segmented" | "popover" | "icon" | "budget" | "cards" | "dial" | "spectrum" | "orbit" | "rack" | "matrix"',
      defaultValue: '"segmented"',
      description:
        "十一种展示形态：包含 dial 精密旋钮、spectrum 共振频谱、orbit 星轨跃迁、rack 航空拨片、matrix 点阵脉冲，以及 stepped / segmented / popover / icon / budget / cards。",
    },
    {
      name: "options",
      type: "ReasoningEffortOption[]",
      defaultValue: "DEFAULT_REASONING_OPTIONS（4 档）",
      description: "档位配置：label、description、latency、tokenBudget、badge、bars。",
    },
    {
      name: "modelLabel",
      type: "string",
      defaultValue: '"4.7"',
      description: "stepped 形态肩峰读数中的模型标识前缀。",
    },
    {
      name: "showMeta",
      type: "boolean",
      defaultValue: "false",
      description: "紧凑形态（segmented / popover）附带预计耗时。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用切换。",
    },
    {
      name: "labels",
      type: "Partial<ReasoningEffortLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖各形态的无障碍名称与卡片文案（group、budgetTitle、budgetTokens、budgetLatency、popoverTrigger、iconTrigger 等）。",
    },
    {
      name: "onValueChange",
      type: "(value: ReasoningEffortLevel) => void",
      defaultValue: "—",
      description: "用户切换档位时触发。",
    },
  ],
  accessibility: [
    'stepped、budget 与 dial 形态基于原生 <input type="range"> 完整支持键盘方向键、Home / End 与辅助技术读数。',
    "segmented / cards / icon / spectrum / orbit / rack / matrix 均采用原生 <fieldset> 与按钮语义（aria-pressed 与清晰 aria-label）。",
    "popover 形态在 React 侧基于 @base-ui/react Popover、跨框架内核侧基于 OverlayController 提供焦点归位与 Escape 关闭。",
    "所有指针过渡与动效均响应 prefers-reduced-motion。",
    "全部默认无障碍名称与卡片文案可经 labels 覆盖，便于多语言接入。",
  ],
};
