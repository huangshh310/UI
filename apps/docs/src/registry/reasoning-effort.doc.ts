import ReasoningEffortBasicDemo from "@/demos/reasoning-effort/basic";
import ReasoningEffortCreativeDemo from "@/demos/reasoning-effort/creative";
import type { ComponentDoc } from "./registry.types";

export const REASONING_EFFORT_DOC: ComponentDoc = {
  slug: "reasoning-effort",
  name: "ReasoningEffort",
  description:
    "精密触感推理深度选择器，提供精密旋钮（dial）、共振频谱（spectrum）、星轨跃迁（orbit）、航空拨片（rack）、点阵脉冲（matrix）与液态肩峰滑块（stepped）等十一种形态，同时支持跨框架 Web Components 内核。",
  category: "ai",
  registryName: "reasoning-effort",
  dependencies: [
    "@base-ui/react",
    "class-variance-authority",
    "lucide-react",
    "clsx",
    "tailwind-merge",
  ],
  createdAt: "2026-12-02",
  usage: `import { ReasoningEffortPicker } from "@/components/ui/reasoning-effort";

export function Example() {
  return <ReasoningEffortPicker defaultValue="high" variant="dial" />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "十一种推理选择器形态预览",
      description:
        "支持在精密旋钮、共振频谱、星轨跃迁、航空拨片、点阵脉冲、液态肩峰滑块、分段胶囊、输入栏下拉、单钮图标循环、思考预算卡与对比卡片之间一键切换。",
      file: "reasoning-effort/basic.tsx",
      Demo: ReasoningEffortBasicDemo,
    },
    {
      slug: "creative",
      name: "五种特色推理选择器联动矩阵",
      description:
        "将精密旋钮、共振频谱、航空拨片、点阵脉冲与星轨跃迁绑定到同一受控状态，直觉对比五种仪器化交互手感。",
      file: "reasoning-effort/creative.tsx",
      Demo: ReasoningEffortCreativeDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "value / defaultValue",
      type: '"low" | "medium" | "high" | "max"',
      defaultValue: '"medium"',
      description: "受控或非受控当前推理深度档位。",
    },
    {
      name: "variant",
      type: '"stepped" | "segmented" | "popover" | "icon" | "budget" | "cards" | "dial" | "spectrum" | "orbit" | "rack" | "matrix"',
      defaultValue: '"segmented"',
      description:
        "十一种展示形态：包含 dial 精密旋钮、spectrum 共振频谱、orbit 星轨跃迁、rack 航空拨片、matrix 点阵脉冲，以及 stepped / segmented / popover / icon / budget / cards。",
    },
    {
      name: "modelLabel / budgetLabel",
      type: "string / string",
      defaultValue: '"4.7" / "思考预算"',
      description: "stepped 形态肩峰读数中的模型标识前缀，以及 budget 形态卡片标题。",
    },
    {
      name: "showMeta / disabled / options / onValueChange",
      type: "boolean / boolean / ReasoningEffortOption[] / (value) => void",
      defaultValue: "false / false / 默认 4 档（含 2K–64K 预算） / —",
      description: "紧凑形态耗时展示、禁用态、自定义档位元数据与变更回调。",
    },
  ],
  accessibility: [
    'stepped、budget 与 dial 形态基于原生 <input type="range"> 完整支持键盘方向键、Home / End 与辅助技术读数。',
    "segmented / cards / icon / spectrum / orbit / rack / matrix 均采用原生 <fieldset> 与按钮语义（aria-pressed 与清晰 aria-label）。",
    "popover 形态在 React 侧基于 @base-ui/react Popover、跨框架内核侧基于 OverlayController 提供焦点归位与 Escape 关闭。",
    "所有指针过渡与动效均响应 prefers-reduced-motion。",
  ],
};
